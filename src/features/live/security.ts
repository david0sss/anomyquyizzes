/**
 * Live-room security layer.
 *
 * Supabase Realtime Broadcast has no sender identity, so we add our own:
 *  - The host creates an ECDSA P-256 key pair. The PUBLIC key is stored in `game_rooms.host_key`
 *    (insert-only column, never updatable) — the private key never leaves the host's sessionStorage.
 *  - Every host-only event (room_meta, question_start, question_reveal, game_finished, game_restart)
 *    is signed. Clients drop anything with a bad signature or a non-increasing sequence number
 *    (replay protection).
 *  - Player events are shape/range validated before they touch any state.
 */
import type {
  GameFinishedPayload,
  LiveGameMode,
  LivePlayer,
  LiveSettings,
  PlayerAnswerPayload,
  QuestionRevealPayload,
  QuestionStartPayload,
  RoomMetaPayload,
} from './types';

export const HOST_EVENTS = [
  'room_meta',
  'question_start',
  'question_reveal',
  'game_finished',
  'game_restart',
] as const;
export type HostEvent = (typeof HOST_EVENTS)[number];

export interface SignedEnvelope {
  data: string; // JSON string of the real payload
  seq: number;
  sig: string; // base64 ECDSA signature
}

const ECDSA = { name: 'ECDSA', namedCurve: 'P-256' } as const;
const SIGN_ALGO = { name: 'ECDSA', hash: 'SHA-256' } as const;

function toB64(buf: ArrayBuffer): string {
  let s = '';
  for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
  return btoa(s);
}

function fromB64(b64: string): Uint8Array<ArrayBuffer> {
  const bin = atob(b64);
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export interface HostKeyPair {
  publicKey: string; // JSON JWK
  privateKey: string; // JSON JWK
}

export async function generateHostKeys(): Promise<HostKeyPair> {
  const pair = await crypto.subtle.generateKey(ECDSA, true, ['sign', 'verify']);
  const pub = await crypto.subtle.exportKey('jwk', pair.publicKey);
  const priv = await crypto.subtle.exportKey('jwk', pair.privateKey);
  return { publicKey: JSON.stringify(pub), privateKey: JSON.stringify(priv) };
}

const signingInput = (code: string, event: string, seq: number, data: string) =>
  new TextEncoder().encode(`${code}|${event}|${seq}|${data}`);

export async function signHostMessage(
  privateKeyJwk: string,
  code: string,
  event: HostEvent,
  seq: number,
  body: unknown
): Promise<SignedEnvelope> {
  const key = await crypto.subtle.importKey(
    'jwk',
    JSON.parse(privateKeyJwk) as JsonWebKey,
    ECDSA,
    false,
    ['sign']
  );
  const data = JSON.stringify(body);
  const sig = await crypto.subtle.sign(SIGN_ALGO, key, signingInput(code, event, seq, data));
  return { data, seq, sig: toB64(sig) };
}

/** Returns the parsed body if (and only if) the signature is valid. */
export async function verifyHostMessage(
  publicKeyJwk: string,
  code: string,
  event: HostEvent,
  envelope: unknown
): Promise<{ body: unknown; seq: number } | null> {
  try {
    if (!envelope || typeof envelope !== 'object') return null;
    const { data, seq, sig } = envelope as Partial<SignedEnvelope>;
    if (typeof data !== 'string' || data.length > 100_000) return null;
    if (typeof seq !== 'number' || !Number.isFinite(seq)) return null;
    if (typeof sig !== 'string' || sig.length > 200) return null;

    const key = await crypto.subtle.importKey(
      'jwk',
      JSON.parse(publicKeyJwk) as JsonWebKey,
      ECDSA,
      false,
      ['verify']
    );
    const ok = await crypto.subtle.verify(
      SIGN_ALGO,
      key,
      fromB64(sig),
      signingInput(code, event, seq, data)
    );
    return ok ? { body: JSON.parse(data), seq } : null;
  } catch {
    return null;
  }
}

/* ----------------------------- sanitizers ----------------------------- */

/** 1–24 chars; letters/digits/space and a few safe symbols only. Never trust incoming nicknames. */
export function sanitizeNickname(raw: unknown, fallback = ''): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw
    .normalize('NFKC')
    .replace(/[^\p{L}\p{N} _.\-']/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 24);
  return cleaned || fallback;
}

export function sanitizeAvatarUrl(raw: unknown): string | null {
  if (typeof raw !== 'string' || raw.length > 2048) return null;
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' ? u.toString() : null;
  } catch {
    return null;
  }
}

const ID_RE = /^[A-Za-z0-9_\-.:]{1,64}$/;
const isId = (v: unknown): v is string => typeof v === 'string' && ID_RE.test(v);
const isInt = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;
const MODES: LiveGameMode[] = ['click', 'type_targeted', 'draw_flag'];
const QTYPES = ['name', 'capital', 'flag'] as const;

/* ----------------------------- validators ----------------------------- */

export function validateAnswer(raw: unknown): PlayerAnswerPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as Record<string, unknown>;
  if (!isId(p.playerId) || !isId(p.clickedEntityId)) return null;
  if (!isInt(p.questionIndex, 0, 500)) return null;
  if (typeof p.isCorrect !== 'boolean') return null;
  if (typeof p.points !== 'number' || !Number.isFinite(p.points)) return null;
  const points = Math.round(p.points);
  if (points < 0 || points > 1000) return null;
  let similarity: number | undefined;
  if (p.similarity !== undefined) {
    if (typeof p.similarity !== 'number' || !Number.isFinite(p.similarity)) return null;
    if (p.similarity < 0 || p.similarity > 100) return null;
    similarity = p.similarity;
  }
  return {
    playerId: p.playerId,
    nickname: sanitizeNickname(p.nickname, 'Player'),
    questionIndex: p.questionIndex,
    clickedEntityId: p.clickedEntityId,
    isCorrect: p.isCorrect,
    points,
    similarity,
  };
}

export function validateSettings(raw: unknown): LiveSettings | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as Record<string, unknown>;
  if (!MODES.includes(s.mode as LiveGameMode)) return null;
  if (!(s.questionCount === 'all' || s.questionCount === 10 || s.questionCount === 20)) return null;
  if (![10, 15, 30, 45, 60].includes(s.timePerQuestion as number)) return null;
  if (!QTYPES.includes(s.questionType as (typeof QTYPES)[number])) return null;
  return s as unknown as LiveSettings;
}

export function validateRoomMeta(raw: unknown): RoomMetaPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const m = raw as Record<string, unknown>;
  if (!isId(m.testId)) return null;
  const settings = validateSettings(m.settings);
  if (!settings) return null;
  return { testId: m.testId, settings, phase: 'lobby' as RoomMetaPayload['phase'] };
}

export function validateQuestionStart(raw: unknown): QuestionStartPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const q = raw as Record<string, unknown>;
  if (!isId(q.testId) || !isId(q.entityId)) return null;
  if (!MODES.includes(q.mode as LiveGameMode)) return null;
  if (!QTYPES.includes(q.questionType as (typeof QTYPES)[number])) return null;
  if (!isInt(q.questionIndex, 0, 500) || !isInt(q.totalQuestions, 1, 500)) return null;
  if (!isInt(q.durationSec, 5, 120)) return null;
  if (typeof q.startedAt !== 'number') return null;
  if (q.flagCode !== undefined && !(typeof q.flagCode === 'string' && /^[a-z0-9-]{2,12}$/i.test(q.flagCode))) {
    return null;
  }
  if (
    q.flagUrl !== undefined &&
    !(typeof q.flagUrl === 'string' && q.flagUrl.length <= 300 && /^(\/(?!\/)|https:\/\/)/.test(q.flagUrl))
  ) {
    return null;
  }
  return q as unknown as QuestionStartPayload;
}

function validateLeaderboard(raw: unknown): LivePlayer[] | null {
  if (!Array.isArray(raw) || raw.length > 200) return null;
  const out: LivePlayer[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') return null;
    const p = item as Record<string, unknown>;
    if (!isId(p.id)) return null;
    if (typeof p.score !== 'number' || !Number.isFinite(p.score) || p.score < 0 || p.score > 500_000) return null;
    if (!isInt(p.correctCount, 0, 500)) return null;
    out.push({
      id: p.id,
      nickname: sanitizeNickname(p.nickname, 'Player'),
      avatarUrl: sanitizeAvatarUrl(p.avatarUrl),
      score: Math.round(p.score),
      correctCount: p.correctCount,
      lastPoints: isInt(p.lastPoints, 0, 1000) ? p.lastPoints : 0,
    });
  }
  return out;
}

export function validateReveal(raw: unknown): QuestionRevealPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (!isInt(r.questionIndex, 0, 500) || !isId(r.correctEntityId)) return null;
  const leaderboard = validateLeaderboard(r.leaderboard);
  if (!leaderboard) return null;
  return { questionIndex: r.questionIndex, correctEntityId: r.correctEntityId, leaderboard };
}

export function validateFinished(raw: unknown): GameFinishedPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const f = raw as Record<string, unknown>;
  if (!isInt(f.totalQuestions, 0, 500)) return null;
  const leaderboard = validateLeaderboard(f.leaderboard);
  if (!leaderboard) return null;
  return { leaderboard, totalQuestions: f.totalQuestions };
}
