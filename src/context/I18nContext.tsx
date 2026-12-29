import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import enUi from '../locales/en/ui.json';
import type { EntityLocalization, FeedbackRanges, Language } from '../types/quiz';
import { isRtlLanguage } from '../config/languages';
import {
  getLangFromPathname,
  localizePath,
  switchPathnameLanguage,
} from '../utils/routes';
import { saveLanguage } from '../utils/storage';
import { trackEvent } from '../utils/analytics';

type UiBundle = typeof enUi;
type EntitiesBundle = Record<string, EntityLocalization>;

// Dynamic per-language loaders (each compiles to its own tiny Vite chunk!)
const uiLoaders = import.meta.glob<{ default: UiBundle }>('../locales/*/ui.json');
const entitiesLoaders = import.meta.glob<{ default: EntitiesBundle }>(
  '../locales/*/entities.json'
);

// In-memory caches for instant repeat switching
const uiCache = new Map<Language, UiBundle>([['en', enUi]]);
const entitiesCache = new Map<Language, EntitiesBundle>();

async function loadUiBundle(lang: Language): Promise<UiBundle> {
  const cached = uiCache.get(lang);
  if (cached) return cached;
  const loader = uiLoaders[`../locales/${lang}/ui.json`];
  if (!loader) return enUi;
  const mod = await loader();
  uiCache.set(lang, mod.default);
  return mod.default;
}

async function loadEntitiesBundle(lang: Language): Promise<EntitiesBundle> {
  const cached = entitiesCache.get(lang);
  if (cached) return cached;
  const loader = entitiesLoaders[`../locales/${lang}/entities.json`];
  if (!loader) return {};
  const mod = await loader();
  entitiesCache.set(lang, mod.default);
  return mod.default;
}

function getNestedValue(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && key in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

interface I18nContextValue {
  lang: Language;
  dir: 'ltr' | 'rtl';
  isRtl: boolean;
  setLang: (lang: Language) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  getEntity: (entityId: string) => EntityLocalization;
  getFeedbackList: (rangeKey: keyof FeedbackRanges) => string[];
  toPath: (path: string) => string;
  ensureEntitiesLoaded: () => void;
  entitiesReady: boolean;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const lang: Language = getLangFromPathname(location.pathname);
  const isRtl = isRtlLanguage(lang);
  const dir: 'ltr' | 'rtl' = isRtl ? 'rtl' : 'ltr';

  const [uiBundle, setUiBundle] = useState<UiBundle>(() => uiCache.get(lang) ?? enUi);
  const [entitiesBundle, setEntitiesBundle] = useState<EntitiesBundle>(
    () => entitiesCache.get(lang) ?? {}
  );
  const [enEntitiesFallback, setEnEntitiesFallback] = useState<EntitiesBundle>(
    () => entitiesCache.get('en') ?? {}
  );
  const [entitiesRequested, setEntitiesRequested] = useState(false);

  // Keep <html lang="..." dir="..."> synchronized with active language
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  // Lazily load UI bundle for active language
  useEffect(() => {
    const cached = uiCache.get(lang);
    if (cached) {
      setUiBundle(cached);
      return;
    }
    let active = true;
    loadUiBundle(lang).then((loaded) => {
      if (active) setUiBundle(loaded);
    });
    return () => {
      active = false;
    };
  }, [lang]);

  // Lazily load Entities bundle ONLY when requested (e.g. Game / Results / LiveRoom)
  useEffect(() => {
    if (!entitiesRequested) return;
    let active = true;

    const cachedLang = entitiesCache.get(lang);
    if (cachedLang) {
      setEntitiesBundle(cachedLang);
    } else {
      loadEntitiesBundle(lang).then((loaded) => {
        if (active) setEntitiesBundle(loaded);
      });
    }

    if (!entitiesCache.has('en')) {
      loadEntitiesBundle('en').then((loaded) => {
        if (active) setEnEntitiesFallback(loaded);
      });
    } else {
      setEnEntitiesFallback(entitiesCache.get('en')!);
    }

    return () => {
      active = false;
    };
  }, [lang, entitiesRequested]);

  const ensureEntitiesLoaded = useCallback(() => {
    setEntitiesRequested(true);
  }, []);

  const setLang = useCallback(
    (nextLang: Language) => {
      if (nextLang === lang) return;
      saveLanguage(nextLang);
      trackEvent('language_changed', { from: lang, to: nextLang });
      const targetUrl = switchPathnameLanguage(
        location.pathname,
        location.search,
        nextLang
      );
      navigate(targetUrl, { state: location.state });
    },
    [lang, location.pathname, location.search, location.state, navigate]
  );

  const toPath = useCallback(
    (path: string) => localizePath(path, lang),
    [lang]
  );

  // Automatic fallback to English if a key is missing in the active bundle
  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      const raw = getNestedValue(uiBundle, key) ?? getNestedValue(enUi, key);
      if (typeof raw !== 'string') return key;
      if (!params) return raw;
      return raw.replace(/\{\{(\w+)\}\}/g, (_, k: string) =>
        params[k] !== undefined ? String(params[k]) : `{{${k}}}`
      );
    },
    [uiBundle]
  );

  const getEntity = useCallback(
    (entityId: string): EntityLocalization => {
      return (
        entitiesBundle[entityId] ??
        enEntitiesFallback[entityId] ?? { name: entityId }
      );
    },
    [entitiesBundle, enEntitiesFallback]
  );

  const getFeedbackList = useCallback(
    (rangeKey: keyof FeedbackRanges): string[] => {
      return (
        uiBundle.results?.feedback?.[rangeKey] ??
        enUi.results.feedback[rangeKey] ??
        []
      );
    },
    [uiBundle]
  );

  const entitiesReady = entitiesCache.has(lang);

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      dir,
      isRtl,
      setLang,
      t,
      getEntity,
      getFeedbackList,
      toPath,
      ensureEntitiesLoaded,
      entitiesReady,
    }),
    [
      lang,
      dir,
      isRtl,
      setLang,
      t,
      getEntity,
      getFeedbackList,
      toPath,
      ensureEntitiesLoaded,
      entitiesReady,
    ]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useTranslation(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useTranslation must be used within I18nProvider');
  }
  return ctx;
}
