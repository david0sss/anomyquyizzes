import type { QuestionType } from '../../types/quiz';

export type LiveGameMode = 'click' | 'type_targeted' | 'draw_flag';
export type LiveQuestionCount = 10 | 20 | 'all';
export type LiveTimeLimit = 10 | 15 | 30 | 45 | 60;
export type LiveRole = 'host' | 'player';
export type LivePhase = 'lobby' | 'question' | 'reveal' | 'podium';

export interface LiveSettings {
  mode: LiveGameMode;
  questionCount: LiveQuestionCount;
  timePerQuestion: LiveTimeLimit;
  questionType: Extract<QuestionType, 'name' | 'capital' | 'flag'>;
}

export interface LivePlayer {
  id: string;
  nickname: string;
  avatarUrl?: string | null;
  score: number;
  correctCount: number;
  lastPoints?: number;
}

export interface LiveSessionInfo {
  code: string;
  role: LiveRole;
  playerId: string;
  nickname: string;
  avatarUrl?: string | null;
  testId?: string;
  settings?: LiveSettings;
  /** Host ECDSA public key (JWK JSON) used to verify host-only events. */
  hostPublicKey?: string;
  /** Host ECDSA private key (JWK JSON) — only ever present in the host's own sessionStorage. */
  hostPrivateKey?: string;
}

export interface QuestionStartPayload {
  testId: string;
  mode: LiveGameMode;
  questionIndex: number;
  totalQuestions: number;
  entityId: string;
  flagCode?: string;
  flagUrl?: string;
  hasComplexEmblem?: boolean;
  durationSec: number;
  questionType: Extract<QuestionType, 'name' | 'capital' | 'flag'>;
  startedAt: number;
}

export interface PlayerAnswerPayload {
  playerId: string;
  nickname: string;
  questionIndex: number;
  clickedEntityId: string;
  isCorrect: boolean;
  points: number;
  similarity?: number;
}

export interface QuestionRevealPayload {
  questionIndex: number;
  correctEntityId: string;
  leaderboard: LivePlayer[];
}

export interface GameFinishedPayload {
  leaderboard: LivePlayer[];
  totalQuestions: number;
}

export interface RoomMetaPayload {
  testId: string;
  settings: LiveSettings;
  phase: LivePhase;
}

export function generateRoomCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function normalizeRoomCode(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 6);
}

export function formatRoomCode(code: string): string {
  const clean = normalizeRoomCode(code);
  if (clean.length <= 3) return clean;
  return `${clean.slice(0, 3)} ${clean.slice(3)}`;
}

/**
 * Kahoot-style speed scoring: 500 to 1000 points for a correct answer.
 */
export function calculateKahootPoints(elapsedMs: number, durationSec: number): number {
  const totalMs = Math.max(1000, durationSec * 1000);
  const clamped = Math.max(0, Math.min(totalMs, elapsedMs));
  const speedRatio = 1 - clamped / totalMs;
  return Math.round(500 + speedRatio * 500);
}

/**
 * Proportional accuracy scoring for draw_flag mode (up to 1000 pts, with small speed bonus at >=80%).
 */
export function calculateDrawPoints(
  similarityPercent: number,
  elapsedMs: number,
  durationSec: number
): number {
  const base = Math.round(Math.max(0, Math.min(100, similarityPercent)) * 10);
  if (similarityPercent < 80) return base;
  const totalMs = Math.max(1000, durationSec * 1000);
  const speedRatio = Math.max(0, 1 - Math.min(totalMs, elapsedMs) / totalMs);
  const bonus = Math.round(speedRatio * 50);
  return Math.min(1000, base + bonus);
}

export function generateClientId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `p-${Math.random().toString(36).slice(2, 10)}-${Date.now()}`;
}

const SESSION_PREFIX = 'anomy_live_session_';

export function saveLiveSession(session: LiveSessionInfo): void {
  try {
    sessionStorage.setItem(
      `${SESSION_PREFIX}${normalizeRoomCode(session.code)}`,
      JSON.stringify(session)
    );
  } catch {
    // Ignore storage errors
  }
}

export function loadLiveSession(code: string): LiveSessionInfo | null {
  try {
    const raw = sessionStorage.getItem(`${SESSION_PREFIX}${normalizeRoomCode(code)}`);
    if (!raw) return null;
    return JSON.parse(raw) as LiveSessionInfo;
  } catch {
    return null;
  }
}
