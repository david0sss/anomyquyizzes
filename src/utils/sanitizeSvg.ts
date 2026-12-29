/**
 * Defence-in-depth SVG sanitizer. SVG schemes are first-party files from /public/maps/svg,
 * but they are injected with dangerouslySetInnerHTML, so we strip anything executable
 * (scripts, foreignObject, event handlers, external/javascript: hrefs) before rendering.
 */

const FORBIDDEN_TAGS = new Set([
  'script',
  'foreignobject',
  'iframe',
  'object',
  'embed',
  'audio',
  'video',
  'link',
  'meta',
  'style-import',
]);

const SMIL_TAGS = new Set(['set', 'animate']);

function cleanElement(el: Element): void {
  const tag = el.localName.toLowerCase();

  if (FORBIDDEN_TAGS.has(tag)) {
    el.remove();
    return;
  }

  if (SMIL_TAGS.has(tag) && /href/i.test(el.getAttribute('attributeName') ?? '')) {
    el.remove();
    return;
  }

  for (const attr of Array.from(el.attributes)) {
    const name = attr.name.toLowerCase();
    const value = attr.value.trim().toLowerCase();

    if (name.startsWith('on')) {
      el.removeAttribute(attr.name);
      continue;
    }

    if ((name === 'href' || name.endsWith(':href')) && !value.startsWith('#')) {
      el.removeAttribute(attr.name);
      continue;
    }

    if (
      name === 'style' &&
      (value.includes('javascript:') || value.includes('expression(') || value.includes('@import'))
    ) {
      el.removeAttribute(attr.name);
    }
  }

  for (const child of Array.from(el.children)) {
    cleanElement(child);
  }
}

export interface SanitizedSvg {
  innerHtml: string;
  viewBox: string | null;
}

/** Parses SVG markup, strips unsafe nodes/attributes and returns the inner markup of the root <svg>. */
export function sanitizeSvgMarkup(markup: string): SanitizedSvg {
  const doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
  const root = doc.documentElement;

  if (!root || root.localName.toLowerCase() !== 'svg' || doc.querySelector('parsererror')) {
    return { innerHtml: '', viewBox: null };
  }

  for (const child of Array.from(root.children)) {
    cleanElement(child);
  }

  return { innerHtml: root.innerHTML, viewBox: root.getAttribute('viewBox') };
}

/** Sanitizes an SVG *fragment* (content that goes inside an existing <svg>/<g>). */
export function sanitizeSvgFragment(fragment: string): string {
  return sanitizeSvgMarkup(
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">${fragment}</svg>`
  ).innerHtml;
}
