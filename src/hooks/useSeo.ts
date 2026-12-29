import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_META,
  SUPPORTED_LANGUAGES,
  type Language,
} from '../config/languages';
import { localizePath, stripLangPrefix } from '../utils/routes';

export interface SeoConfig {
  title: string;
  description: string;
  lang: Language;
  ogType?: 'website' | 'article';
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string, hreflang?: string): void {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector<HTMLLinkElement>(selector);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Lightweight zero-dependency SEO hook that keeps <html lang>, <title>,
 * meta description, Open Graph, Twitter Card, canonical, and all 14 hreflang tags in sync.
 */
export function useSeo({ title, description, lang, ogType = 'website' }: SeoConfig): void {
  const location = useLocation();

  useEffect(() => {
    const origin = window.location.origin;
    const basePath = stripLangPrefix(location.pathname);
    const canonicalBase = basePath === '/' ? '/quizzes' : basePath;

    const currentUrl = `${origin}${localizePath(canonicalBase, lang)}`;
    const defaultEnUrl = `${origin}${localizePath(canonicalBase, DEFAULT_LANGUAGE)}`;
    const meta = LANGUAGE_META[lang];

    document.documentElement.lang = lang;
    document.documentElement.dir = meta.dir;
    document.title = title;

    upsertMeta('name', 'description', description);

    // Open Graph
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:url', currentUrl);
    upsertMeta('property', 'og:locale', meta.ogLocale);
    upsertMeta('property', 'og:site_name', 'AnomyQuizzes');

    // Twitter Card
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);

    // Canonical + hreflang alternates for all 14 supported languages + x-default
    upsertLink('canonical', currentUrl);
    for (const code of SUPPORTED_LANGUAGES) {
      upsertLink('alternate', `${origin}${localizePath(canonicalBase, code)}`, code);
    }
    upsertLink('alternate', defaultEnUrl, 'x-default');
  }, [title, description, lang, ogType, location.pathname]);
}
