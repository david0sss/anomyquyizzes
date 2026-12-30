import type { Language, TriviaLocalizedText, TriviaQuestion } from '../types/quiz';

export type TriviaLocaleMap = Record<string, TriviaLocalizedText>;

const triviaLocaleCache = new Map<string, TriviaLocaleMap>();
const inflightRequests = new Map<string, Promise<TriviaLocaleMap | null>>();

export function getCachedTriviaLocale(
  quizId: string,
  lang: Language
): TriviaLocaleMap | null {
  return triviaLocaleCache.get(`${quizId}:${lang}`) ?? null;
}

/**
 * Lazily fetches the translated questions/options/explanations for a single
 * trivia quiz and language from `/quizzes/trivia/i18n/{quizId}/{lang}.json`.
 * Results are cached in memory for instant switching back.
 */
export async function loadTriviaLocale(
  quizId: string,
  lang: Language
): Promise<TriviaLocaleMap | null> {
  const key = `${quizId}:${lang}`;
  const cached = triviaLocaleCache.get(key);
  if (cached) return cached;

  const inflight = inflightRequests.get(key);
  if (inflight) return inflight;

  const promise = (async () => {
    try {
      const res = await fetch(`/quizzes/trivia/i18n/${quizId}/${lang}.json`);
      if (!res.ok) return null;
      const data = (await res.json()) as TriviaLocaleMap;
      triviaLocaleCache.set(key, data);
      return data;
    } catch {
      return null;
    } finally {
      inflightRequests.delete(key);
    }
  })();

  inflightRequests.set(key, promise);
  return promise;
}

/**
 * Resolves a trivia question's localized text, preferring the dynamically loaded
 * language map, then inline locale, and falling back to English only as a safety net.
 */
export function resolveTriviaQuestionText(
  question: TriviaQuestion,
  lang: Language,
  localeMap: TriviaLocaleMap | null
): TriviaLocalizedText | undefined {
  return (
    localeMap?.[question.id] ??
    question.locales[lang] ??
    question.locales.en
  );
}
