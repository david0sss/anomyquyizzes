import type { EntityLocalization, QuestionType } from '../types/quiz';

/**
 * Normalizes user input and candidate answers:
 * - lowercases
 * - replaces Russian 'ё' with 'е'
 * - strips combining diacritics (e.g. 'í' -> 'i', 'ș' -> 's')
 * - converts hyphens and punctuation into spaces
 * - collapses multiple spaces and trims
 */
export function normalizeAnswer(value: string): string {
  return value
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/ß/g, 'ss')
    .replace(/ł/g, 'l')
    .replace(/ø/g, 'o')
    .replace(/æ/g, 'ae')
    .replace(/œ/g, 'oe')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[-–—_.,'’"`()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Classic dynamic programming Levenshtein edit distance.
 */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);

  for (let j = 0; j <= b.length; j++) {
    prev[j] = j;
  }

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= b.length; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) {
      prev[j] = curr[j];
    }
  }

  return prev[b.length];
}

/**
 * Returns all valid textual answers (primary + synonyms) for an entity and question type.
 */
export function getAcceptedAnswers(
  loc: EntityLocalization,
  questionType: QuestionType
): string[] {
  if (questionType === 'capital') {
    const list: string[] = [];
    if (loc.capital) list.push(loc.capital);
    if (loc.capitalSynonyms) list.push(...loc.capitalSynonyms);
    return list;
  }

  const list: string[] = [loc.name];
  if (loc.synonyms) list.push(...loc.synonyms);
  return list;
}

/**
 * Checks whether user input matches any accepted answer.
 * When `allowFuzzy` is true, allows Levenshtein distance <= 1 for normalized candidates longer than 5 chars.
 */
export function isAnswerMatch(
  input: string,
  candidates: string[],
  allowFuzzy = true
): boolean {
  const normInput = normalizeAnswer(input);
  if (!normInput) return false;

  for (const candidate of candidates) {
    const normCand = normalizeAnswer(candidate);
    if (!normCand) continue;

    if (normInput === normCand) return true;

    if (allowFuzzy && normCand.length > 5 && Math.abs(normInput.length - normCand.length) <= 1) {
      if (levenshtein(normInput, normCand) <= 1) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Formats seconds as MM:SS.
 */
export function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
