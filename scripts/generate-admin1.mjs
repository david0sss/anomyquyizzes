/**
 * Automated Admin-1 (Country Regions) Quiz Generator for AnomyQuizzes
 * Downloads Public Domain Natural Earth 10m Admin-1 GeoJSON (cached in .cache/),
 * simplifies per-country geometries into lightweight TopoJSON in public/maps/admin1/{iso2}.json,
 * writes per-country localized region metadata to public/maps/admin1/{iso2}.meta.json,
 * and outputs a tiny index src/data/tests/admin1-registry.json (Zero Bundle Bloat!).
 *
 * Run: node scripts/generate-admin1.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const topojsonServer = require('topojson-server');
const topojsonSimplify = require('topojson-simplify');

const ROOT = process.cwd();
const CACHE_DIR = path.join(ROOT, '.cache');
const CACHE_FILE = path.join(CACHE_DIR, 'ne_10m_admin_1_states_provinces.geojson');
const OUT_DIR = path.join(ROOT, 'public', 'maps', 'admin1');
const REGISTRY_OUT = path.join(ROOT, 'src', 'data', 'tests', 'admin1-registry.json');

const NE_URL =
  'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson';

const SUPPORTED_LANGS = ['en', 'ru', 'nl', 'fr', 'de', 'zh', 'ja', 'pl', 'uk', 'it', 'es', 'pt', 'he', 'ar'];

const MIN_REGIONS = 4;

async function ensureGeoJson() {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  if (fs.existsSync(CACHE_FILE)) {
    const stat = fs.statSync(CACHE_FILE);
    if (stat.size > 1_000_000) {
      console.log(`Using cached Natural Earth Admin-1 (${(stat.size / 1024 / 1024).toFixed(1)} MB)`);
      return JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
    }
  }

  console.log('Downloading Natural Earth 10m Admin-1 GeoJSON (Public Domain)...');
  const res = await fetch(NE_URL);
  if (!res.ok) {
    throw new Error(`Failed to download Natural Earth Admin-1: HTTP ${res.status}`);
  }
  const text = await res.text();
  fs.writeFileSync(CACHE_FILE, text);
  console.log(`Downloaded and cached (${(text.length / 1024 / 1024).toFixed(1)} MB)`);
  return JSON.parse(text);
}

function getBoundsCenter(features) {
  let minLon = Infinity;
  let maxLon = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;

  function visit(coords) {
    if (!Array.isArray(coords)) return;
    if (typeof coords[0] === 'number' && typeof coords[1] === 'number') {
      const [lon, lat] = coords;
      if (lon < minLon) minLon = lon;
      if (lon > maxLon) maxLon = lon;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    } else {
      for (const c of coords) visit(c);
    }
  }

  for (const f of features) {
    if (f.geometry?.coordinates) visit(f.geometry.coordinates);
  }

  const spanLon = maxLon - minLon;
  // Detect antimeridian-crossing countries (e.g. Russia, USA, Fiji)
  if (spanLon > 180) {
    return { lon: 100, lat: (minLat + maxLat) / 2, crossesAntimeridian: true };
  }
  return {
    lon: (minLon + maxLon) / 2,
    lat: (minLat + maxLat) / 2,
    crossesAntimeridian: false,
  };
}

function extractSynonyms(rawAlt, primary) {
  if (!rawAlt || typeof rawAlt !== 'string') return [];
  return rawAlt
    .split(/[|;,]/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && s.toLowerCase() !== primary.toLowerCase())
    .slice(0, 3);
}

async function main() {
  const geo = await ensureGeoJson();
  fs.mkdirSync(OUT_DIR, { recursive: true });

  // Group features by ISO-2 country code
  const byCountry = new Map();

  for (const feat of geo.features ?? []) {
    const p = feat.properties ?? {};
    const iso2 = (p.iso_a2 || '').trim().toUpperCase();
    const name = (p.name || p.name_en || '').trim();
    if (!/^[A-Z]{2}$/.test(iso2) || !name || !feat.geometry) {
      continue;
    }
    if (!byCountry.has(iso2)) {
      byCountry.set(iso2, []);
    }
    byCountry.get(iso2).push(feat);
  }

  const registry = [];
  let totalBytes = 0;

  const sortedCodes = [...byCountry.keys()].sort();

  for (const iso2 of sortedCodes) {
    const rawFeatures = byCountry.get(iso2);
    // Deduplicate regions by normalized name inside the same country
    const seenNames = new Set();
    const cleanFeatures = [];
    for (const f of rawFeatures) {
      const p = f.properties ?? {};
      const baseName = (p.name_en || p.name || '').trim();
      const key = baseName.toLowerCase();
      if (!baseName || seenNames.has(key)) continue;
      seenNames.add(key);
      cleanFeatures.push(f);
    }

    if (cleanFeatures.length < MIN_REGIONS) continue;

    // Exclude tiny overseas-only territories for cleaner metropolitan framing on France/Netherlands/etc.
    // Keep all regions except Antarctica or invalid coords
    const entities = [];
    const fcFeatures = [];
    const localEntities = {};
    for (const lang of SUPPORTED_LANGS) {
      localEntities[lang] = {};
    }

    for (let i = 0; i < cleanFeatures.length; i++) {
      const f = cleanFeatures[i];
      const p = f.properties ?? {};
      const featureId = String(i + 1);
      const entityId = `${iso2}-${featureId}`;

      entities.push({
        id: entityId,
        mapFeatureId: featureId,
      });

      fcFeatures.push({
        type: 'Feature',
        id: featureId,
        properties: {},
        geometry: f.geometry,
      });

      const fallbackName = (p.name_en || p.name || entityId).trim();
      const baseSynonyms = extractSynonyms(p.name_alt, fallbackName);

      for (const lang of SUPPORTED_LANGS) {
        const neField = `name_${lang}`;
        const rawLocal = (p[neField] || '').trim();
        const localized = rawLocal || fallbackName;
        const syns = new Set();

        if (localized !== fallbackName) {
          syns.add(fallbackName);
        }
        if (p.name && p.name.trim() !== localized) {
          syns.add(p.name.trim());
        }
        for (const s of baseSynonyms) {
          if (s !== localized) syns.add(s);
        }

        localEntities[lang][entityId] = {
          name: localized,
          ...(syns.size > 0 ? { synonyms: [...syns].slice(0, 3) } : {}),
        };
      }
    }

    // Build simplified TopoJSON
    const fc = { type: 'FeatureCollection', features: fcFeatures };
    let topo = topojsonServer.topology({ regions: fc }, 1e4);
    topo = topojsonSimplify.presimplify(topo);
    // Adaptive simplification: keep tiny countries crisp, simplify large multi-region countries smoothly
    const quantile = cleanFeatures.length > 40 ? 0.08 : cleanFeatures.length > 15 ? 0.14 : 0.22;
    const minWeight = topojsonSimplify.quantile(topo, quantile);
    topo = topojsonSimplify.simplify(topo, minWeight);

    const codeLower = iso2.toLowerCase();
    const topoJsonStr = JSON.stringify(topo);
    fs.writeFileSync(path.join(OUT_DIR, `${codeLower}.json`), topoJsonStr);
    totalBytes += topoJsonStr.length;

    // Choose optimal projection
    const center = getBoundsCenter(fcFeatures);
    let projection;
    if (iso2 === 'US') {
      projection = { type: 'albersUsa' };
    } else if (iso2 === 'RU') {
      projection = {
        type: 'azimuthalEqualArea',
        rotate: [-100, -62, 0],
      };
    } else if (center.crossesAntimeridian) {
      projection = {
        type: 'naturalEarth1',
        rotate: [-160, 0, 0],
      };
    } else {
      projection = {
        type: 'azimuthalEqualArea',
        rotate: [Number((-center.lon).toFixed(2)), Number((-center.lat).toFixed(2)), 0],
      };
    }

    const meta = {
      id: `regions-${codeLower}`,
      category: 'admin1',
      availableModes: ['click', 'type_targeted', 'type_blitz'],
      availableQuestionTypes: ['name'],
      mapSource: {
        type: 'topojson',
        dataset: 'custom',
        url: `/maps/admin1/${codeLower}.json`,
        objectName: 'regions',
        projection,
      },
      entities,
      localEntities,
    };

    fs.writeFileSync(path.join(OUT_DIR, `${codeLower}.meta.json`), JSON.stringify(meta));

    registry.push({
      id: `regions-${codeLower}`,
      iso2,
      count: entities.length,
    });
  }

  fs.writeFileSync(REGISTRY_OUT, JSON.stringify(registry));

  console.log(`Generated ${registry.length} Admin-1 country region quizzes in public/maps/admin1/`);
  console.log(
    `Total TopoJSON size: ${(totalBytes / 1024 / 1024).toFixed(2)} MB (avg ${(
      totalBytes /
      Math.max(1, registry.length) /
      1024
    ).toFixed(1)} KB/country)`
  );
  console.log(
    `Registry file size: ${(fs.statSync(REGISTRY_OUT).size / 1024).toFixed(1)} KB`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
