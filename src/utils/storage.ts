import type { GameMode, Language, QuestionType, ThemeMode } from '../types/quiz';
import { isSupportedLanguage } from '../config/languages';

export type CookieConsent = 'all' | 'essential';

export interface SavedLobbySettings {
  mode?: GameMode;
  questionType?: QuestionType;
  timerEnabled?: boolean;
}

const CONSENT_COOKIE = 'anomy_cookie_consent';
const LANG_KEY = 'anomy_lang';
const THEME_KEY = 'anomy_theme';
const SETTINGS_KEY = 'anomy_lobby_settings';
const CONSENT_MAX_AGE_DAYS = 180;

export function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export function setCookie(name: string, value: string, days: number): void {
  if (typeof document === 'undefined') return;
  const maxAge = Math.floor(days * 24 * 60 * 60);
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

export function getCookieConsent(): CookieConsent | null {
  const val = getCookie(CONSENT_COOKIE);
  if (val === 'all' || val === 'essential') return val;
  try {
    const ls = localStorage.getItem(CONSENT_COOKIE);
    if (ls === 'all' || ls === 'essential') return ls;
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function saveCookieConsent(consent: CookieConsent): void {
  setCookie(CONSENT_COOKIE, consent, CONSENT_MAX_AGE_DAYS);
  try {
    localStorage.setItem(CONSENT_COOKIE, consent);
  } catch {
    // Ignore storage errors
  }
}

export function getSavedLanguage(): Language | null {
  const cookieVal = getCookie(LANG_KEY);
  if (isSupportedLanguage(cookieVal)) return cookieVal;
  try {
    const val = localStorage.getItem(LANG_KEY);
    if (isSupportedLanguage(val)) return val;
  } catch {
    // Ignore
  }
  return null;
}

export function saveLanguage(lang: Language): void {
  setCookie(LANG_KEY, lang, CONSENT_MAX_AGE_DAYS);
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // Ignore
  }
}

export function getSavedTheme(): ThemeMode {
  const cookieVal = getCookie(THEME_KEY);
  if (cookieVal === 'light' || cookieVal === 'dark') return cookieVal;
  try {
    const val = localStorage.getItem(THEME_KEY);
    if (val === 'light' || val === 'dark') return val;
  } catch {
    // Ignore
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  setCookie(THEME_KEY, theme, CONSENT_MAX_AGE_DAYS);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
}

export function getSavedLobbySettings(): SavedLobbySettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as SavedLobbySettings;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveLobbySettings(settings: SavedLobbySettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}
