import {
  DEFAULT_LANGUAGE,
  isSupportedLanguage,
  type Language,
} from '../config/languages';

/**
 * Detects active language from the URL pathname.
 * English is the default (no prefix); all other 13 languages use `/:lang/...`.
 */
export function getLangFromPathname(pathname: string): Language {
  const firstSegment = pathname.replace(/^\/+/, '').split('/')[0]?.toLowerCase();
  if (firstSegment && firstSegment !== DEFAULT_LANGUAGE && isSupportedLanguage(firstSegment)) {
    return firstSegment;
  }
  return DEFAULT_LANGUAGE;
}

/**
 * Removes any leading `/:lang` prefix so routes can be normalized consistently.
 */
export function stripLangPrefix(pathname: string): string {
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const segments = clean.split('/');
  const first = segments[1]?.toLowerCase();
  if (first && first !== DEFAULT_LANGUAGE && isSupportedLanguage(first)) {
    const rest = `/${segments.slice(2).join('/')}`;
    return rest === '' ? '/' : rest;
  }
  return clean || '/';
}

/**
 * Builds a localized path for the given target language.
 * Examples:
 * - localizePath('/quizzes/europe', 'en') => '/quizzes/europe'
 * - localizePath('/quizzes/europe', 'nl') => '/nl/quizzes/europe'
 * - localizePath('/', 'ja')               => '/ja/quizzes'
 */
export function localizePath(path: string, lang: Language): string {
  const normalized = stripLangPrefix(path.startsWith('/') ? path : `/${path}`);
  if (lang !== DEFAULT_LANGUAGE) {
    if (normalized === '/') return `/${lang}/quizzes`;
    return `/${lang}${normalized}`;
  }
  return normalized;
}

/**
 * Switches the language of the current URL while preserving query parameters.
 */
export function switchPathnameLanguage(
  pathname: string,
  search: string,
  targetLang: Language
): string {
  const basePath = stripLangPrefix(pathname);
  const nextPath = localizePath(basePath === '/' ? '/quizzes' : basePath, targetLang);
  return `${nextPath}${search}`;
}
