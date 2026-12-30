import { ALL_QUIZZES, getQuizMetaById } from '../data/tests/catalog';
import type { Language, QuizMeta } from '../types/quiz';

export type TrendingPeriod = 'today' | 'week';

export interface RecentQuizEntry {
  quizId: string;
  lastPlayedAt: number;
  bestAccuracy?: number;
}

const FAVORITES_KEY = 'anomy_favorites';
const RECENT_KEY = 'anomy_recent';
const PLAY_COUNTS_KEY = 'anomy_play_counts';
const MAX_RECENT = 6;

// Realistic base popularity weights (distinct for Today vs This Week).
// Easily replaceable with a real backend API fetch in the future.
const BASE_TRENDING_TODAY: Record<string, number> = {
  europe: 148,
  cosmos_astronomy: 140,
  world: 132,
  tech_internet: 124,
  us_states: 118,
  world_history: 112,
  general_logic: 105,
  eu: 94,
  cinema_music: 90,
  asia: 87,
  science_nature: 84,
  south_america: 79,
  art_culture: 76,
  g20: 74,
  sports_records: 70,
  africa: 68,
  post_soviet: 65,
  island_nations: 58,
  microstates: 54,
  oceania: 49,
  middle_east: 46,
  north_central_america: 44,
  east_southeast_asia: 42,
  eastern_europe_balkans: 38,
  northern_western_europe: 36,
};

const BASE_TRENDING_WEEK: Record<string, number> = {
  world: 940,
  europe: 910,
  cosmos_astronomy: 840,
  world_history: 790,
  us_states: 760,
  tech_internet: 720,
  general_logic: 680,
  science_nature: 650,
  africa: 620,
  asia: 595,
  cinema_music: 575,
  art_culture: 540,
  sports_records: 525,
  eu: 510,
  g20: 470,
  microstates: 445,
  island_nations: 410,
  post_soviet: 390,
  south_america: 365,
  north_central_america: 330,
  oceania: 310,
  middle_east: 295,
  east_southeast_asia: 280,
  northern_western_europe: 265,
  eastern_europe_balkans: 245,
};

// ============================================================================
// Favorites
// ============================================================================

export function getFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
}

export function toggleFavorite(quizId: string): string[] {
  const current = getFavorites();
  const exists = current.includes(quizId);
  const next = exists ? current.filter((id) => id !== quizId) : [quizId, ...current];
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

/**
 * Merges cloud-synced favorites and best scores from Supabase profile into localStorage.
 */
export function mergeCloudProgress(
  cloudFavorites: string[],
  cloudBestScores: Record<string, number>
): void {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(cloudFavorites));
  } catch {
    // Ignore
  }

  const recent = getRecentEntries();
  const recentMap = new Map(recent.map((r) => [r.quizId, r]));
  for (const [quizId, score] of Object.entries(cloudBestScores)) {
    const prev = recentMap.get(quizId);
    if (prev) {
      prev.bestAccuracy = Math.max(prev.bestAccuracy ?? 0, score);
    } else {
      recentMap.set(quizId, {
        quizId,
        lastPlayedAt: Date.now() - 1000,
        bestAccuracy: score,
      });
    }
  }
  saveRecentEntries([...recentMap.values()].sort((a, b) => b.lastPlayedAt - a.lastPlayedAt));
}

// ============================================================================
// Recently Played & Local Play Counts
// ============================================================================

export function getRecentEntries(): RecentQuizEntry[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is RecentQuizEntry =>
        item && typeof item === 'object' && typeof item.quizId === 'string'
    );
  } catch {
    return [];
  }
}

function saveRecentEntries(entries: RecentQuizEntry[]): void {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(entries.slice(0, MAX_RECENT)));
  } catch {
    // Ignore
  }
}

function getLocalPlayCounts(): Record<string, number> {
  try {
    const raw = localStorage.getItem(PLAY_COUNTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export function recordQuizLaunch(quizId: string): void {
  // Update recent list
  const entries = getRecentEntries();
  const existing = entries.find((e) => e.quizId === quizId);
  const updated: RecentQuizEntry = {
    quizId,
    lastPlayedAt: Date.now(),
    bestAccuracy: existing?.bestAccuracy,
  };
  const next = [updated, ...entries.filter((e) => e.quizId !== quizId)];
  saveRecentEntries(next);

  // Increment local popularity score
  const counts = getLocalPlayCounts();
  counts[quizId] = (counts[quizId] ?? 0) + 1;
  try {
    localStorage.setItem(PLAY_COUNTS_KEY, JSON.stringify(counts));
  } catch {
    // Ignore
  }
}

export function recordQuizCompletion(quizId: string, accuracyPercent: number): void {
  const entries = getRecentEntries();
  const existing = entries.find((e) => e.quizId === quizId);
  const best =
    existing?.bestAccuracy !== undefined
      ? Math.max(existing.bestAccuracy, accuracyPercent)
      : accuracyPercent;

  const updated: RecentQuizEntry = {
    quizId,
    lastPlayedAt: Date.now(),
    bestAccuracy: best,
  };
  const next = [updated, ...entries.filter((e) => e.quizId !== quizId)];
  saveRecentEntries(next);
}

export function getRecentlyPlayedQuizzes(
  limit = 4
): Array<{ quiz: QuizMeta; bestAccuracy?: number }> {
  const entries = getRecentEntries();
  const result: Array<{ quiz: QuizMeta; bestAccuracy?: number }> = [];
  for (const entry of entries) {
    const quiz = getQuizMetaById(entry.quizId);
    if (quiz) {
      result.push({ quiz, bestAccuracy: entry.bestAccuracy });
    }
    if (result.length >= limit) break;
  }
  return result;
}

// ============================================================================
// Trending (Async-ready for future backend swap)
// ============================================================================

export async function getTrendingQuizzes(
  period: TrendingPeriod,
  limit = 4
): Promise<QuizMeta[]> {
  const baseScores = period === 'today' ? BASE_TRENDING_TODAY : BASE_TRENDING_WEEK;
  const localCounts = getLocalPlayCounts();
  const localMultiplier = period === 'today' ? 12 : 25;

  const ranked = [...ALL_QUIZZES].sort((a, b) => {
    const scoreA = (baseScores[a.id] ?? 10) + (localCounts[a.id] ?? 0) * localMultiplier;
    const scoreB = (baseScores[b.id] ?? 10) + (localCounts[b.id] ?? 0) * localMultiplier;
    return scoreB - scoreA;
  });

  return ranked.slice(0, limit);
}

// ============================================================================
// Regional Recommendations (Client-side timezone & browser language)
// ============================================================================

const CIS_TIMEZONE_KEYWORDS = [
  'Moscow',
  'Minsk',
  'Kiev',
  'Kyiv',
  'Almaty',
  'Tashkent',
  'Yerevan',
  'Baku',
  'Tbilisi',
  'Bishkek',
  'Dushanbe',
  'Ashgabat',
  'Chisinau',
  'Samara',
  'Yekaterinburg',
  'Novosibirsk',
  'Vladivostok',
  'Kaliningrad',
];

export function getRegionalRecommendations(lang: Language, limit = 4): QuizMeta[] {
  let tz = '';
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    tz = '';
  }

  const browserLang =
    typeof navigator !== 'undefined' ? (navigator.language || '').toLowerCase() : '';

  let preferredIds: string[];

  if (
    CIS_TIMEZONE_KEYWORDS.some((city) => tz.includes(city)) ||
    lang === 'ru' ||
    browserLang.startsWith('ru')
  ) {
    preferredIds = ['post_soviet', 'europe', 'eastern_europe_balkans', 'world'];
  } else if (tz.startsWith('Europe/')) {
    preferredIds = ['europe', 'eu', 'northern_western_europe', 'eastern_europe_balkans'];
  } else if (tz.startsWith('America/')) {
    preferredIds = ['us_states', 'north_central_america', 'south_america', 'world'];
  } else if (tz.startsWith('Asia/')) {
    preferredIds = ['asia', 'east_southeast_asia', 'middle_east', 'world'];
  } else if (tz.startsWith('Africa/')) {
    preferredIds = ['africa', 'middle_east', 'world', 'g20'];
  } else if (tz.startsWith('Australia/') || tz.startsWith('Pacific/')) {
    preferredIds = ['oceania', 'island_nations', 'east_southeast_asia', 'world'];
  } else {
    preferredIds = ['europe', 'world', 'us_states', 'g20'];
  }

  const quizzes = preferredIds
    .map((id) => getQuizMetaById(id))
    .filter((q): q is QuizMeta => Boolean(q));

  return quizzes.slice(0, limit);
}
