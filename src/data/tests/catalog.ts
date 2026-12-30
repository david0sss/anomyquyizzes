import { QUIZ_REGISTRY } from './registry';
import admin1Entries from './admin1-registry.json';
import scienceEntries from './science-registry.json';
import triviaEntries from './trivia-registry.json';
import type {
  EntityLocalization,
  GameMode,
  Language,
  MechanicFilter,
  PreviewIconType,
  QuizConfig,
  QuizMeta,
  TestCategory,
} from '../../types/quiz';

interface Admin1RawEntry {
  id: string;
  iso2: string;
  count: number;
}

interface ScienceRawEntry {
  id: string;
  category: 'science';
  count: number;
  previewIcon: PreviewIconType;
  coverImage?: string;
}

interface TriviaRawEntry {
  id: string;
  category: Exclude<TestCategory, 'all'>;
  count: number;
  previewIcon: PreviewIconType;
  coverImage?: string;
  mode?: GameMode;
  mechanic?: Exclude<MechanicFilter, 'all'>;
}

const configCache = new Map<string, QuizConfig>();

async function fetchQuizMetaJson(url: string): Promise<QuizConfig> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch quiz config ${url}: HTTP ${res.status}`);
  }
  return (await res.json()) as QuizConfig;
}

const scienceQuizzes: QuizMeta[] = (scienceEntries as ScienceRawEntry[]).map((entry) => ({
  id: entry.id,
  category: 'science',
  count: entry.count,
  availableModes: ['click', 'type_targeted', 'type_blitz'],
  availableQuestionTypes: ['name'],
  previewIcon: entry.previewIcon,
  coverImage: entry.coverImage,
  loadConfig: () => fetchQuizMetaJson(`/maps/svg/${entry.id}.meta.json`),
}));

const triviaQuizzes: QuizMeta[] = (triviaEntries as TriviaRawEntry[]).map((entry) => ({
  id: entry.id,
  category: entry.category,
  count: entry.count,
  availableModes: [entry.mode ?? 'trivia'],
  availableQuestionTypes: ['name'],
  previewIcon: entry.previewIcon,
  coverImage: entry.coverImage,
  isTrivia: true,
  mechanic: entry.mechanic ?? 'trivia',
  loadConfig: () => fetchQuizMetaJson(`/quizzes/trivia/${entry.id}.json`),
}));

const admin1Quizzes: QuizMeta[] = (admin1Entries as Admin1RawEntry[]).map((entry) => {
  const codeLower = entry.iso2.toLowerCase();
  return {
    id: entry.id,
    category: 'admin1',
    count: entry.count,
    availableModes: ['click', 'type_targeted', 'type_blitz'],
    availableQuestionTypes: ['name'],
    previewIcon: 'world',
    countryIso2: entry.iso2,
    loadConfig: () => fetchQuizMetaJson(`/maps/admin1/${codeLower}.meta.json`),
  };
});

/**
 * Full unified quiz catalog:
 * 17 core geography quizzes + 5 scientific SVG diagrams + 200+ Admin-1 country region quizzes.
 * Only lightweight metadata lives here; maps and per-quiz entities are fetched lazily from public/maps/.
 */
export const ALL_QUIZZES: QuizMeta[] = [
  ...QUIZ_REGISTRY,
  ...triviaQuizzes,
  ...scienceQuizzes,
  ...admin1Quizzes,
];

const quizMetaMap = new Map<string, QuizMeta>(ALL_QUIZZES.map((q) => [q.id, q]));

export function getQuizMetaById(id: string): QuizMeta | undefined {
  return quizMetaMap.get(id);
}

export async function loadQuizById(id: string): Promise<QuizConfig | null> {
  const cached = configCache.get(id);
  if (cached) return cached;

  const meta = quizMetaMap.get(id);
  if (!meta) return null;

  const config = await meta.loadConfig();
  configCache.set(id, config);
  return config;
}

// Cached Intl.DisplayNames instances per language for zero-bloat localized country names
const regionDisplayNamesCache = new Map<Language, Intl.DisplayNames>();

export function getLocalizedCountryName(iso2: string, lang: Language): string {
  try {
    let dn = regionDisplayNamesCache.get(lang);
    if (!dn) {
      dn = new Intl.DisplayNames([lang], { type: 'region' });
      regionDisplayNamesCache.set(lang, dn);
    }
    return dn.of(iso2.toUpperCase()) ?? iso2.toUpperCase();
  } catch {
    return iso2.toUpperCase();
  }
}

export function getQuizTitle(
  quiz: QuizMeta,
  lang: Language,
  t: (key: string, params?: Record<string, string | number>) => string
): string {
  if (quiz.countryIso2) {
    const country = getLocalizedCountryName(quiz.countryIso2, lang);
    return t('menu.admin1Title', { country });
  }
  return t(`tests.${quiz.id}.title`);
}

export function getQuizDescription(
  quiz: QuizMeta,
  lang: Language,
  t: (key: string, params?: Record<string, string | number>) => string
): string {
  if (quiz.countryIso2) {
    const country = getLocalizedCountryName(quiz.countryIso2, lang);
    return t('menu.admin1Desc', { country, count: quiz.count });
  }
  return t(`tests.${quiz.id}.description`);
}

/**
 * Resolves an entity's localized name/capital/synonyms, checking per-quiz localEntities first
 * (for Admin-1 and Science quizzes) before falling back to the global I18n entities bundle.
 */
export function resolveQuizEntity(
  quiz: QuizConfig | null | undefined,
  entityId: string,
  lang: Language,
  fallbackGetEntity: (id: string) => EntityLocalization
): EntityLocalization {
  if (quiz?.localEntities) {
    const local = quiz.localEntities[lang]?.[entityId] ?? quiz.localEntities.en?.[entityId];
    if (local) return local;
  }
  return fallbackGetEntity(entityId);
}
