/**
 * Shared lazy SVG flag resolver with in-memory cache.
 * Loads only the requested flag SVG on demand instead of bundling all ~260 flags into CSS.
 */

const localFlagLoaders = import.meta.glob<string>(
  '/node_modules/flag-icons/flags/4x3/*.svg',
  { query: '?url', import: 'default' }
);

const urlCache = new Map<string, string>();

export function getCachedFlagUrl(flagCode?: string, flagUrl?: string): string | null {
  if (flagUrl) return flagUrl;
  if (!flagCode) return null;
  return urlCache.get(flagCode.toLowerCase()) ?? null;
}

export async function resolveFlagUrl(
  flagCode?: string,
  flagUrl?: string
): Promise<string | null> {
  if (flagUrl) return flagUrl;
  if (!flagCode) return null;

  const code = flagCode.toLowerCase();
  const cached = urlCache.get(code);
  if (cached) return cached;

  const key = `/node_modules/flag-icons/flags/4x3/${code}.svg`;
  const loader = localFlagLoaders[key];
  if (!loader) return null;

  const resolved = await loader();
  urlCache.set(code, resolved);
  return resolved;
}
