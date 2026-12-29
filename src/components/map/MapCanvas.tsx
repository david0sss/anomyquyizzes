import React, {
  forwardRef,
  memo,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  geoAlbersUsa,
  geoAzimuthalEqualArea,
  geoMercator,
  geoNaturalEarth1,
  geoPath,
  type GeoProjection,
} from 'd3-geo';
import { select } from 'd3-selection';
import { zoom, zoomIdentity, type ZoomBehavior, type ZoomTransform } from 'd3-zoom';
import { feature } from 'topojson-client';
import { sanitizeSvgFragment, sanitizeSvgMarkup } from '../../utils/sanitizeSvg';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import type {
  EntityStatus,
  MapSource,
  QuizEntity,
  TopoDataset,
  TopoJsonMapSource,
} from '../../types/quiz';

export interface MapCanvasHandle {
  resetZoom: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
}

export interface MapClickPayload {
  entityId: string;
  clientX: number;
  clientY: number;
}

export interface MapCanvasProps {
  mapSource: MapSource;
  entities: QuizEntity[];
  entityStatuses: Record<string, EntityStatus>;
  flashErrorId?: string | null;
  interactive?: boolean;
  onEntityClick?: (payload: MapClickPayload) => void;
  className?: string;
}

type AnyTopology = Topology<Record<string, GeometryCollection>>;

const topologyCache = new Map<string, AnyTopology>();
const svgCache = new Map<string, { innerHtml: string; viewBox: string }>();

async function loadTopology(
  dataset: TopoDataset,
  url?: string
): Promise<AnyTopology> {
  const cacheKey = url ? `url:${url}` : dataset;
  const cached = topologyCache.get(cacheKey);
  if (cached) return cached;

  let topo: AnyTopology;
  if (url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch map ${url}: HTTP ${res.status}`);
    topo = (await res.json()) as AnyTopology;
  } else {
    let mod: { default: unknown };
    switch (dataset) {
      case 'europe-50m':
        mod = await import('../../data/maps/europe-50m.json');
        break;
      case 'us-states-10m':
        mod = await import('us-atlas/states-10m.json');
        break;
      case 'world-110m':
        mod = await import('world-atlas/countries-110m.json');
        break;
      case 'world-50m':
      default:
        mod = await import('world-atlas/countries-50m.json');
        break;
    }
    topo = mod.default as AnyTopology;
  }

  topologyCache.set(cacheKey, topo);
  return topo;
}

async function loadSvgFile(
  url: string,
  fallbackViewBox?: string
): Promise<{ innerHtml: string; viewBox: string }> {
  const cached = svgCache.get(url);
  if (cached) return cached;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch SVG ${url}: HTTP ${res.status}`);
  const text = await res.text();

  const sanitized = sanitizeSvgMarkup(text);
  const viewBox = sanitized.viewBox || fallbackViewBox || '0 0 800 600';
  const innerHtml = sanitized.innerHtml;

  const entry = { innerHtml, viewBox };
  svgCache.set(url, entry);
  return entry;
}

const VIEWBOX_WIDTH = 1000;
const VIEWBOX_HEIGHT = 680;
const FIT_PADDING = 30;
const BASE_MARKER_RADIUS = 6.5;
const BASE_MARKER_STROKE = 1.35;
const BASE_STROKE_WIDTH = 0.75;

function createProjection(
  source: TopoJsonMapSource,
  fitTarget: Feature<Geometry> | FeatureCollection<Geometry>
): GeoProjection {
  const { type, rotate, fitBounds } = source.projection;

  let proj: GeoProjection;
  switch (type) {
    case 'albersUsa':
      proj = geoAlbersUsa();
      break;
    case 'mercator':
      proj = geoMercator();
      break;
    case 'naturalEarth1':
      proj = geoNaturalEarth1();
      break;
    case 'azimuthalEqualArea':
    default:
      proj = geoAzimuthalEqualArea();
      break;
  }

  if (rotate && type !== 'albersUsa') {
    proj.rotate(rotate);
  }

  const extent: [[number, number], [number, number]] = [
    [FIT_PADDING, FIT_PADDING],
    [VIEWBOX_WIDTH - FIT_PADDING, VIEWBOX_HEIGHT - FIT_PADDING],
  ];

  if (fitBounds && type !== 'albersUsa') {
    const [[west, south], [east, north]] = fitBounds;
    const boundsFeature: Feature<Geometry> = {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'MultiPoint',
        coordinates: [
          [west, south],
          [east, south],
          [east, north],
          [west, north],
          [(west + east) / 2, north],
          [(west + east) / 2, south],
        ],
      },
    };
    proj.fitExtent(extent, boundsFeature);
  } else {
    proj.fitExtent(extent, fitTarget);
  }

  return proj;
}

function getStatusClass(
  base: 'map-region' | 'map-marker',
  status: EntityStatus | undefined,
  interactive: boolean,
  isFlashing: boolean
): string {
  const classes: string[] = [base];
  if (isFlashing) {
    classes.push(`${base}--flash-error`);
  }
  switch (status) {
    case 'target':
      classes.push(`${base}--target`);
      break;
    case 'correct':
      classes.push(`${base}--correct`);
      break;
    case 'retry2':
      classes.push(`${base}--retry2`);
      break;
    case 'retry3':
      classes.push(`${base}--retry3`);
      break;
    case 'wrong':
      classes.push(`${base}--wrong`);
      break;
    case 'reveal':
      classes.push(`${base}--reveal`);
      if (interactive) classes.push(`${base}--interactive`);
      break;
    case 'idle':
    default:
      if (interactive) classes.push(`${base}--interactive`);
      break;
  }
  return classes.join(' ');
}

const MapCanvasInner = forwardRef<MapCanvasHandle, MapCanvasProps>(
  (
    {
      mapSource,
      entities,
      entityStatuses,
      flashErrorId = null,
      interactive = true,
      onEntityClick,
      className = '',
    },
    ref
  ) => {
    const svgRef = useRef<SVGSVGElement | null>(null);
    const zoomBehaviorRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
    const rawSvgGroupRef = useRef<SVGGElement | null>(null);
    const [transform, setTransform] = useState<ZoomTransform>(() => zoomIdentity);

    const datasetKey = mapSource.type === 'topojson' ? mapSource.dataset : null;
    const topoUrl = mapSource.type === 'topojson' ? mapSource.url : undefined;
    const topoCacheKey = topoUrl ? `url:${topoUrl}` : datasetKey;
    const [loadedTopology, setLoadedTopology] = useState<AnyTopology | null>(() =>
      topoCacheKey ? topologyCache.get(topoCacheKey) ?? null : null
    );

    const svgUrl = mapSource.type === 'svg-url' ? mapSource.url : null;
    const svgFallbackViewBox = mapSource.type === 'svg-url' ? mapSource.viewBox : undefined;
    const [loadedSvg, setLoadedSvg] = useState<{ innerHtml: string; viewBox: string } | null>(
      () => (svgUrl ? svgCache.get(svgUrl) ?? null : null)
    );

    useEffect(() => {
      if (!datasetKey || !topoCacheKey) {
        setLoadedTopology(null);
        return;
      }
      const cached = topologyCache.get(topoCacheKey);
      if (cached) {
        setLoadedTopology(cached);
        return;
      }
      let active = true;
      loadTopology(datasetKey, topoUrl).then((topo) => {
        if (active) setLoadedTopology(topo);
      });
      return () => {
        active = false;
      };
    }, [datasetKey, topoUrl, topoCacheKey]);

    useEffect(() => {
      if (!svgUrl) {
        setLoadedSvg(null);
        return;
      }
      const cached = svgCache.get(svgUrl);
      if (cached) {
        setLoadedSvg(cached);
        return;
      }
      let active = true;
      loadSvgFile(svgUrl, svgFallbackViewBox).then((parsed) => {
        if (active) setLoadedSvg(parsed);
      });
      return () => {
        active = false;
      };
    }, [svgUrl, svgFallbackViewBox]);

    const entityByFeatureId = useMemo(() => {
      const map = new Map<string, QuizEntity>();
      for (const e of entities) {
        if (e.mapFeatureId) {
          map.set(e.mapFeatureId, e);
        }
      }
      return map;
    }, [entities]);

    // Memoize expensive D3 auto-projection + SVG path generation
    const topoData = useMemo(() => {
      if (mapSource.type !== 'topojson' || !loadedTopology) return null;

      const geoObject = loadedTopology.objects[mapSource.objectName];
      if (!geoObject) return null;

      const collection = feature(
        loadedTopology,
        geoObject
      ) as unknown as FeatureCollection<Geometry>;

      // Collect playable features (+ marker coordinates) for auto fitExtent
      const playableFeatures: Feature<Geometry>[] = [];
      for (const feat of collection.features) {
        const featureId = feat.id !== undefined ? String(feat.id) : undefined;
        const matched = featureId ? entityByFeatureId.get(featureId) : undefined;
        if (matched && !matched.markerOnly) {
          playableFeatures.push(feat);
        }
      }

      const markerPoints: [number, number][] = entities
        .filter((e): e is QuizEntity & { markerCoords: [number, number] } =>
          Array.isArray(e.markerCoords)
        )
        .map((e) => e.markerCoords);

      const fitFeatures: Feature<Geometry>[] = [...playableFeatures];
      if (markerPoints.length > 0 && mapSource.projection.type !== 'albersUsa') {
        fitFeatures.push({
          type: 'Feature',
          properties: {},
          geometry: { type: 'MultiPoint', coordinates: markerPoints },
        });
      }

      const fitTarget: FeatureCollection<Geometry> =
        fitFeatures.length > 0
          ? { type: 'FeatureCollection', features: fitFeatures }
          : collection;

      const projection = createProjection(mapSource, fitTarget);
      const pathGenerator = geoPath(projection);

      const contextPaths: { key: string; d: string }[] = [];
      const playablePaths: { entityId: string; d: string }[] = [];

      for (let i = 0; i < collection.features.length; i++) {
        const feat = collection.features[i];
        const featureId = feat.id !== undefined ? String(feat.id) : undefined;
        const d = pathGenerator(feat);
        if (!d) continue;

        const matchedEntity = featureId ? entityByFeatureId.get(featureId) : undefined;
        if (matchedEntity && !matchedEntity.markerOnly) {
          playablePaths.push({ entityId: matchedEntity.id, d });
        } else {
          contextPaths.push({ key: featureId ?? `ctx-${i}`, d });
        }
      }

      const markers = entities
        .filter((e): e is QuizEntity & { markerCoords: [number, number] } =>
          Array.isArray(e.markerCoords)
        )
        .map((e) => {
          const projected = projection(e.markerCoords);
          if (!projected || Number.isNaN(projected[0]) || Number.isNaN(projected[1])) {
            return null;
          }
          return { entityId: e.id, cx: projected[0], cy: projected[1] };
        })
        .filter((m): m is { entityId: string; cx: number; cy: number } => m !== null);

      return { contextPaths, playablePaths, markers };
    }, [mapSource, loadedTopology, entities, entityByFeatureId]);

    // Configure d3-zoom on the SVG element
    useEffect(() => {
      const svgEl = svgRef.current;
      if (!svgEl) return;

      const svgSelection = select(svgEl);
      const zoomBehavior = zoom<SVGSVGElement, unknown>()
        .scaleExtent([1, 12])
        .translateExtent([
          [-300, -300],
          [VIEWBOX_WIDTH + 300, VIEWBOX_HEIGHT + 300],
        ])
        .on('zoom', (event) => {
          setTransform(event.transform);
        });

      svgSelection.call(zoomBehavior);
      zoomBehaviorRef.current = zoomBehavior;

      return () => {
        svgSelection.on('.zoom', null);
      };
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        resetZoom: () => {
          if (!svgRef.current || !zoomBehaviorRef.current) return;
          select(svgRef.current).call(zoomBehaviorRef.current.transform, zoomIdentity);
        },
        zoomIn: () => {
          if (!svgRef.current || !zoomBehaviorRef.current) return;
          select(svgRef.current).call(zoomBehaviorRef.current.scaleBy, 1.45);
        },
        zoomOut: () => {
          if (!svgRef.current || !zoomBehaviorRef.current) return;
          select(svgRef.current).call(zoomBehaviorRef.current.scaleBy, 1 / 1.45);
        },
      }),
      []
    );

    // Sync status classes and click handlers for raw-svg & fetched svg-url diagrams
    useEffect(() => {
      if (
        (mapSource.type !== 'raw-svg' && mapSource.type !== 'svg-url') ||
        !rawSvgGroupRef.current
      ) {
        return;
      }
      const root = rawSvgGroupRef.current;
      const cleanups: (() => void)[] = [];

      for (const entity of entities) {
        const escaped = CSS.escape(entity.id);
        const el =
          root.querySelector<SVGElement>(`[data-id="${escaped}"]`) ??
          root.querySelector<SVGElement>(`[id="${escaped}"]`);
        if (!el) continue;

        const status = entityStatuses[entity.id];
        const isFlashing = flashErrorId === entity.id;
        const isClickable =
          interactive &&
          (status === undefined || status === 'idle' || status === 'reveal');
        el.setAttribute('class', getStatusClass('map-region', status, isClickable, isFlashing));

        const handler = (e: MouseEvent) => {
          if (!interactive || !onEntityClick) return;
          e.stopPropagation();
          onEntityClick({ entityId: entity.id, clientX: e.clientX, clientY: e.clientY });
        };
        el.addEventListener('click', handler);
        cleanups.push(() => el.removeEventListener('click', handler));
      }

      return () => {
        cleanups.forEach((fn) => fn());
      };
    }, [mapSource, loadedSvg, entities, entityStatuses, flashErrorId, interactive, onEntityClick]);

    const k = transform.k;
    const strokeWidth = k <= 1 ? BASE_STROKE_WIDTH : Math.max(0.2, BASE_STROKE_WIDTH / Math.pow(k, 0.7));
    const markerRadius =
      k <= 1 ? BASE_MARKER_RADIUS : Math.max(2.2, BASE_MARKER_RADIUS / Math.pow(k, 0.55));
    const markerStrokeWidth =
      k <= 1 ? BASE_MARKER_STROKE : Math.max(0.45, BASE_MARKER_STROKE / Math.pow(k, 0.55));

    const handleEntityClick = (entityId: string, e: React.MouseEvent) => {
      if (!interactive || !onEntityClick) return;
      e.stopPropagation();
      onEntityClick({ entityId, clientX: e.clientX, clientY: e.clientY });
    };

    const viewBox =
      mapSource.type === 'raw-svg'
        ? mapSource.viewBox
        : mapSource.type === 'svg-url'
        ? loadedSvg?.viewBox ?? mapSource.viewBox ?? '0 0 800 600'
        : `0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`;

    return (
      <div
        dir="ltr"
        className={`map-canvas-container relative w-full h-full overflow-hidden ${className}`}
      >
        <svg
          ref={svgRef}
          viewBox={viewBox}
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-full block cursor-grab active:cursor-grabbing"
          aria-label="Interactive map"
        >
          <g transform={`translate(${transform.x},${transform.y}) scale(${transform.k})`}>
            {mapSource.type === 'topojson' && topoData && (
              <>
                {/* Layer 1: Surrounding geographic context (non-interactive) */}
                <g>
                  {topoData.contextPaths.map((item) => (
                    <path
                      key={item.key}
                      d={item.d}
                      className="map-context-land"
                      strokeWidth={strokeWidth * 0.8}
                      strokeLinejoin="round"
                    />
                  ))}
                </g>

                {/* Layer 2: Playable regions */}
                <g>
                  {topoData.playablePaths.map((item) => {
                    const status = entityStatuses[item.entityId];
                    const isFlashing = flashErrorId === item.entityId;
                    const isClickable =
                      interactive &&
                      (status === undefined || status === 'idle' || status === 'reveal');
                    return (
                      <path
                        key={item.entityId}
                        d={item.d}
                        data-entity-id={item.entityId}
                        className={getStatusClass('map-region', status, isClickable, isFlashing)}
                        strokeWidth={strokeWidth}
                        strokeLinejoin="round"
                        onClick={(e) => handleEntityClick(item.entityId, e)}
                      />
                    );
                  })}
                </g>

                {/* Layer 3: Clickable circular markers for microstates (inside zoom <g> so coords always align) */}
                <g>
                  {topoData.markers.map((marker) => {
                    const status = entityStatuses[marker.entityId];
                    const isFlashing = flashErrorId === marker.entityId;
                    const isClickable =
                      interactive &&
                      (status === undefined || status === 'idle' || status === 'reveal');
                    const isHighlighted = status === 'target' || status === 'reveal';
                    return (
                      <circle
                        key={`marker-${marker.entityId}`}
                        cx={marker.cx}
                        cy={marker.cy}
                        r={isHighlighted ? markerRadius * 1.3 : markerRadius}
                        data-entity-id={marker.entityId}
                        className={getStatusClass('map-marker', status, isClickable, isFlashing)}
                        strokeWidth={markerStrokeWidth}
                        style={{ pointerEvents: 'all' }}
                        onClick={(e) => handleEntityClick(marker.entityId, e)}
                      />
                    );
                  })}
                </g>
              </>
            )}

            {mapSource.type === 'raw-svg' && (
              <g
                ref={rawSvgGroupRef}
                dangerouslySetInnerHTML={{ __html: sanitizeSvgFragment(mapSource.svgContent) }}
              />
            )}

            {mapSource.type === 'svg-url' && loadedSvg && (
              <g
                ref={rawSvgGroupRef}
                dangerouslySetInnerHTML={{ __html: loadedSvg.innerHtml }}
              />
            )}
          </g>
        </svg>
      </div>
    );
  }
);

MapCanvasInner.displayName = 'MapCanvas';

export const MapCanvas = memo(MapCanvasInner);
