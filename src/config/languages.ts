export const SUPPORTED_LANGUAGES = [
  'en',
  'ru',
  'nl',
  'fr',
  'de',
  'zh',
  'ja',
  'pl',
  'uk',
  'it',
  'es',
  'pt',
  'he',
  'ar',
] as const;

export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: Language = 'en';

export const NON_DEFAULT_LANGUAGES: readonly Language[] = SUPPORTED_LANGUAGES.filter(
  (l) => l !== DEFAULT_LANGUAGE
);

export const RTL_LANGUAGES: ReadonlySet<Language> = new Set<Language>(['he', 'ar']);

export interface LanguageMeta {
  code: Language;
  nativeName: string;
  ogLocale: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGE_META: Record<Language, LanguageMeta> = {
  en: { code: 'en', nativeName: 'English', ogLocale: 'en_US', dir: 'ltr' },
  nl: { code: 'nl', nativeName: 'Nederlands', ogLocale: 'nl_NL', dir: 'ltr' },
  fr: { code: 'fr', nativeName: 'Français', ogLocale: 'fr_FR', dir: 'ltr' },
  de: { code: 'de', nativeName: 'Deutsch', ogLocale: 'de_DE', dir: 'ltr' },
  ru: { code: 'ru', nativeName: 'Русский', ogLocale: 'ru_RU', dir: 'ltr' },
  uk: { code: 'uk', nativeName: 'Українська', ogLocale: 'uk_UA', dir: 'ltr' },
  pl: { code: 'pl', nativeName: 'Polski', ogLocale: 'pl_PL', dir: 'ltr' },
  es: { code: 'es', nativeName: 'Español', ogLocale: 'es_ES', dir: 'ltr' },
  it: { code: 'it', nativeName: 'Italiano', ogLocale: 'it_IT', dir: 'ltr' },
  pt: { code: 'pt', nativeName: 'Português', ogLocale: 'pt_PT', dir: 'ltr' },
  ja: { code: 'ja', nativeName: '日本語', ogLocale: 'ja_JP', dir: 'ltr' },
  zh: { code: 'zh', nativeName: '中文', ogLocale: 'zh_CN', dir: 'ltr' },
  he: { code: 'he', nativeName: 'עברית', ogLocale: 'he_IL', dir: 'rtl' },
  ar: { code: 'ar', nativeName: 'العربية', ogLocale: 'ar_AR', dir: 'rtl' },
};

/** Ordered list for the Header LanguageSelector dropdown */
export const LANGUAGE_LIST: LanguageMeta[] = [
  LANGUAGE_META.en,
  LANGUAGE_META.nl,
  LANGUAGE_META.fr,
  LANGUAGE_META.de,
  LANGUAGE_META.ru,
  LANGUAGE_META.uk,
  LANGUAGE_META.pl,
  LANGUAGE_META.es,
  LANGUAGE_META.it,
  LANGUAGE_META.pt,
  LANGUAGE_META.ja,
  LANGUAGE_META.zh,
  LANGUAGE_META.he,
  LANGUAGE_META.ar,
];

export function isSupportedLanguage(value: string | undefined | null): value is Language {
  if (!value) return false;
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(value.toLowerCase());
}

export function isRtlLanguage(lang: Language): boolean {
  return RTL_LANGUAGES.has(lang);
}

/**
 * Matches navigator.language (e.g. 'uk-UA', 'zh-Hans-CN', 'he') to one of our 14 supported languages.
 */
export function detectBrowserLanguage(): Language | null {
  if (typeof navigator === 'undefined') return null;
  const candidates = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];
  for (const raw of candidates) {
    if (!raw) continue;
    const base = raw.toLowerCase().split('-')[0];
    // Handle legacy Hebrew code 'iw'
    const normalized = base === 'iw' ? 'he' : base;
    if (isSupportedLanguage(normalized)) {
      return normalized;
    }
  }
  return null;
}
