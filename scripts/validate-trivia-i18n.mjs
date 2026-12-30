/**
 * Validates that every trivia quiz has complete, non-empty, structurally matching
 * translations across all 14 project languages, with no raw i18n keys.
 *
 * Run: node scripts/validate-trivia-i18n.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const TRIVIA_DIR = path.join(ROOT, 'public', 'quizzes', 'trivia');
const I18N_DIR = path.join(TRIVIA_DIR, 'i18n');
const REGISTRY_PATH = path.join(ROOT, 'src', 'data', 'tests', 'trivia-registry.json');
const LOCALES_DIR = path.join(ROOT, 'src', 'locales');

const ALL_LANGS = ['en', 'ru', 'nl', 'fr', 'de', 'zh', 'ja', 'pl', 'uk', 'it', 'es', 'pt', 'he', 'ar'];
const RAW_KEY_RE = /^(tests|quizzes|categories|lobby|game)\.[a-z0-9_.-]+$/i;

const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
let totalFiles = 0;
let totalQuestionsChecked = 0;
const errors = [];

for (const lang of ALL_LANGS) {
  const uiPath = path.join(LOCALES_DIR, lang, 'ui.json');
  const ui = JSON.parse(fs.readFileSync(uiPath, 'utf8'));
  if (!ui.categories?.[registry[0].category]) {
    errors.push(`[ui:${lang}] missing category key`);
  }
  for (const entry of registry) {
    const t = ui.tests?.[entry.id];
    if (!t?.title?.trim() || !t?.description?.trim()) {
      errors.push(`[ui:${lang}] missing title/description for ${entry.id}`);
    }
  }
}

for (const entry of registry) {
  const quiz = JSON.parse(fs.readFileSync(path.join(TRIVIA_DIR, `${entry.id}.json`), 'utf8'));
  const enQuestions = Array.isArray(quiz.higherLowerItems)
    ? quiz.higherLowerItems.map((h) => ({
        id: h.id,
        locales: {
          en: {
            question: h.locales.en.name,
            options: [h.locales.en.subtitle],
            explanation: h.locales.en.unit,
          },
        },
      }))
    : quiz.triviaQuestions ?? [];

  for (const lang of ALL_LANGS) {
    let map = null;
    if (lang === 'en') {
      map = Object.fromEntries(enQuestions.map((q) => [q.id, q.locales.en]));
    } else {
      const f = path.join(I18N_DIR, entry.id, `${lang}.json`);
      if (!fs.existsSync(f)) {
        errors.push(`[missing] ${entry.id}/${lang}.json`);
        continue;
      }
      try {
        map = JSON.parse(fs.readFileSync(f, 'utf8'));
        totalFiles++;
      } catch (e) {
        errors.push(`[invalid-json] ${entry.id}/${lang}.json: ${e.message}`);
        continue;
      }
    }

    if (Object.keys(map).length !== enQuestions.length) {
      errors.push(`[count-mismatch] ${entry.id}/${lang}.json: got ${Object.keys(map).length}, expected ${enQuestions.length}`);
      continue;
    }

    for (const q of enQuestions) {
      const enItem = q.locales.en;
      const item = map[q.id];
      totalQuestionsChecked++;
      if (!item || typeof item.question !== 'string' || !item.question.trim()) {
        errors.push(`[empty-question] ${entry.id}/${lang}:${q.id}`);
        continue;
      }
      if (RAW_KEY_RE.test(item.question.trim())) {
        errors.push(`[raw-key] ${entry.id}/${lang}:${q.id}`);
      }
      if (!Array.isArray(item.options) || item.options.length !== enItem.options.length) {
        errors.push(`[options-length] ${entry.id}/${lang}:${q.id}`);
        continue;
      }
      if (item.options.some((o) => typeof o !== 'string' || !o.trim() || RAW_KEY_RE.test(o.trim()))) {
        errors.push(`[empty-option] ${entry.id}/${lang}:${q.id}`);
      }
      if (typeof item.explanation !== 'string' || !item.explanation.trim()) {
        errors.push(`[empty-explanation] ${entry.id}/${lang}:${q.id}`);
      }
      if (lang !== 'en') {
        const isShortProperOrUnit = (s) =>
          /^(USD|km\/h|m|km|stations)$/i.test(s.trim()) ||
          /^[\d\s.,%+$°−–/=≈()√φ;!?-]+$/i.test(s.trim()) ||
          (s.trim().split(/\s+/).length <= 5 && s.trim().split(/\s+/).every((w) => /^[\p{Lu}0-9"'(]/u.test(w)));

        if (!isShortProperOrUnit(enItem.question) && item.question.trim().toLowerCase() === enItem.question.trim().toLowerCase()) {
          errors.push(`[untranslated-question] ${entry.id}/${lang}:${q.id}`);
        }
        if (!isShortProperOrUnit(enItem.explanation) && item.explanation.trim().toLowerCase() === enItem.explanation.trim().toLowerCase()) {
          errors.push(`[untranslated-explanation] ${entry.id}/${lang}:${q.id}`);
        }
        const allOptionsNumericOrShort = enItem.options.every((o) => /^[\d\s.,%+$°−–/-]{1,12}(\s*(cm|km|m|kg|g|ml|l|ms|s|Hz))?$/i.test(o.trim()));
        const allProperNamesOrAcronyms = enItem.options.every((o) =>
          o.trim().split(/\s+/).length <= 6 &&
          o.trim().split(/\s+/).every((w) => /^[\p{Lu}0-9"'(]/u.test(w) || /^i[A-Z]/.test(w) || /^(tRNA|rRNA|mRNA|mph|fps|iMac|pointe|cotta)$/i.test(w) || /^f\/\d/i.test(w) || /\.[a-z]{2,4}$/i.test(w) || /^(van|von|de|da|di|do|du|del|la|le|der|alla|the|and|of|in|with|on|at|to|bits?|bytes?|minutes?)$/i.test(w))
        );
        const identicalOpts = item.options.filter(
          (o, idx) => o.trim().toLowerCase() === enItem.options[idx].trim().toLowerCase()
        ).length;
        if (!allOptionsNumericOrShort && !allProperNamesOrAcronyms && identicalOpts === enItem.options.length) {
          errors.push(`[untranslated-options] ${entry.id}/${lang}:${q.id}`);
        }
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`Validation FAILED with ${errors.length} error(s):\n` + errors.slice(0, 20).join('\n'));
  process.exit(1);
}

console.log(`Validation PASSED: ${registry.length} quizzes x 14 languages (${totalFiles} split i18n files, ${totalQuestionsChecked} localized question entries checked, 0 errors).`);
