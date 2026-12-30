/**
 * Verifies that every audio question in public/quizzes/trivia/*.json
 * has a valid audioSpec matching a real handler in src/utils/audioEngine.ts.
 *
 * Run: node scripts/validate-audio.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const TRIVIA_DIR = path.join(ROOT, 'public', 'quizzes', 'trivia');
const ENGINE_PATH = path.join(ROOT, 'src', 'utils', 'audioEngine.ts');

const engineSrc = fs.readFileSync(ENGINE_PATH, 'utf8');
const SUPPORTED_KINDS = ['tone', 'interval', 'chord', 'scale', 'morse', 'rhythm', 'siren'];

for (const kind of SUPPORTED_KINDS) {
  if (!engineSrc.includes(`${kind}: play`)) {
    throw new Error(`Missing handler in audioEngine.ts for kind: ${kind}`);
  }
}

const files = fs.readdirSync(TRIVIA_DIR).filter((f) => f.endsWith('.json'));
let audioQuizCount = 0;
let audioQuestionCount = 0;

for (const file of files) {
  const data = JSON.parse(fs.readFileSync(path.join(TRIVIA_DIR, file), 'utf8'));
  const isAudioQuiz = data.availableModes?.includes('audio');
  const questions = data.triviaQuestions ?? [];

  if (isAudioQuiz) audioQuizCount++;

  for (const q of questions) {
    if (!isAudioQuiz && !q.audioSpec) continue;
    audioQuestionCount++;
    if (!q.audioSpec || !SUPPORTED_KINDS.includes(q.audioSpec.kind)) {
      throw new Error(`Invalid or missing audioSpec in ${file} -> ${q.id}`);
    }
    if (q.audioSpec.kind === 'morse' && !q.audioSpec.morseCode?.trim()) {
      throw new Error(`Empty morseCode in ${file} -> ${q.id}`);
    }
    if (q.audioSpec.kind !== 'morse' && (!Array.isArray(q.audioSpec.notes) || q.audioSpec.notes.length === 0)) {
      throw new Error(`Missing notes array in ${file} -> ${q.id}`);
    }
  }
}

console.log(`Audio validation PASSED: ${audioQuizCount} audio quiz(zes), ${audioQuestionCount} audio questions, all handlers verified in audioEngine.ts.`);
