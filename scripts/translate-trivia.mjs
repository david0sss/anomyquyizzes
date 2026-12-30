/**
 * Translates all trivia quizzes in public/quizzes/trivia/{id}.json into all
 * non-English project languages and writes split per-language bundles to:
 *   public/quizzes/trivia/i18n/{id}/{lang}.json
 *
 * Preserves existing hand-crafted inline translations (e.g. `ru` on the first 8 quizzes).
 * Resumable: skips {id}/{lang}.json files that already exist and pass validation.
 *
 * Run: node scripts/translate-trivia.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const TRIVIA_DIR = path.join(ROOT, 'public', 'quizzes', 'trivia');
const I18N_DIR = path.join(TRIVIA_DIR, 'i18n');
const REGISTRY_PATH = path.join(ROOT, 'src', 'data', 'tests', 'trivia-registry.json');

const TARGET_LANGS = ['ru', 'nl', 'fr', 'de', 'zh', 'ja', 'pl', 'uk', 'it', 'es', 'pt', 'he', 'ar'];
const GT_CODE = { zh: 'zh-CN', he: 'iw' };

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function gtRequest(text, tl, attempt = 0) {
  const code = GT_CODE[tl] ?? tl;
  const url = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=en&tl=${encodeURIComponent(code)}`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: new URLSearchParams({ q: text }).toString(),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (Array.isArray(data)) {
      if (typeof data[0] === 'string') return data.join('');
      if (Array.isArray(data[0])) return data[0].map((c) => c[0]).join('');
    }
    throw new Error('Unexpected response format');
  } catch (err) {
    if (attempt < 5) {
      const waitMs = String(err?.message).includes('429')
        ? 4000 * Math.pow(2, attempt)
        : 600 * Math.pow(2, attempt);
      await sleep(waitMs);
      return gtRequest(text, tl, attempt + 1);
    }
    throw err;
  }
}

const cleanLine = (s) => s.replace(/\r?\n/g, ' ').trim();

async function translateQuestion(q, tl) {
  const en = q.locales.en;
  const optCount = en.options.length;
  const lines = [cleanLine(en.question), ...en.options.map(cleanLine), cleanLine(en.explanation)];

  const joined = await gtRequest(lines.join('\n'), tl);
  const parts = joined.split('\n').map((s) => s.trim());

  if (parts.length === lines.length && parts.every((p) => p.length > 0)) {
    return {
      question: parts[0],
      options: parts.slice(1, 1 + optCount),
      explanation: parts[1 + optCount],
    };
  }

  const individual = [];
  for (const line of lines) {
    const tr = (await gtRequest(line, tl)).trim();
    individual.push(tr || line);
  }
  return {
    question: individual[0],
    options: individual.slice(1, 1 + optCount),
    explanation: individual[1 + optCount],
  };
}

/**
 * Translates all questions of a quiz in a single batched POST request (10x fewer API calls).
 * Falls back to per-question translation only if line alignment differs.
 */
async function translateQuizBatch(questions, tl) {
  const allLines = [];
  const stride = 2 + questions[0].locales.en.options.length;
  for (const q of questions) {
    const en = q.locales.en;
    allLines.push(cleanLine(en.question), ...en.options.map(cleanLine), cleanLine(en.explanation));
  }

  const joined = await gtRequest(allLines.join('\n'), tl);
  const parts = joined.split('\n').map((s) => s.trim());

  if (parts.length === allLines.length && parts.every((p) => p.length > 0)) {
    return questions.map((q, idx) => {
      const optCount = q.locales.en.options.length;
      const base = idx * stride;
      return {
        question: parts[base],
        options: parts.slice(base + 1, base + 1 + optCount),
        explanation: parts[base + 1 + optCount],
      };
    });
  }

  // Fallback: translate question-by-question if batch split mismatched
  return mapConcurrent(questions, 3, (q) => translateQuestion(q, tl));
}

function isFileValid(filePath, expectedIds, expectedOptCount = 4) {
  if (!fs.existsSync(filePath)) return false;
  try {
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    for (const id of expectedIds) {
      const item = data[id];
      if (!item || !item.question?.trim() || !item.explanation?.trim()) return false;
      if (!Array.isArray(item.options) || item.options.length !== expectedOptCount || item.options.some((o) => !o?.trim())) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

async function mapConcurrent(items, concurrency, fn) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const idx = next++;
      results[idx] = await fn(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return results;
}

async function main() {
  const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
  let generatedCount = 0;
  let skippedCount = 0;

  for (const entry of registry) {
    const quizPath = path.join(TRIVIA_DIR, `${entry.id}.json`);
    const quiz = JSON.parse(fs.readFileSync(quizPath, 'utf8'));
    const questions = Array.isArray(quiz.higherLowerItems)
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
    const expectedIds = questions.map((q) => q.id);
    const expectedOptCount = questions[0]?.locales?.en?.options?.length ?? 4;
    const quizI18nDir = path.join(I18N_DIR, entry.id);
    fs.mkdirSync(quizI18nDir, { recursive: true });

    for (const lang of TARGET_LANGS) {
      const outPath = path.join(quizI18nDir, `${lang}.json`);
      if (isFileValid(outPath, expectedIds, expectedOptCount)) {
        skippedCount++;
        continue;
      }

      // Preserve hand-crafted inline locale if all questions already have it
      if (questions.every((q) => q.locales?.[lang]?.question && q.locales[lang].options?.length === expectedOptCount)) {
        const map = {};
        for (const q of questions) {
          map[q.id] = q.locales[lang];
        }
        fs.writeFileSync(outPath, JSON.stringify(map));
        generatedCount++;
        continue;
      }

      const translatedList = await translateQuizBatch(questions, lang);
      await sleep(300);
      const map = {};
      questions.forEach((q, idx) => {
        map[q.id] = translatedList[idx];
      });
      fs.writeFileSync(outPath, JSON.stringify(map));
      generatedCount++;
    }
    console.log(`Processed ${entry.id} (${questions.length} questions)`);
  }

  console.log(`Done. Generated: ${generatedCount} files, Skipped (cached): ${skippedCount} files.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
