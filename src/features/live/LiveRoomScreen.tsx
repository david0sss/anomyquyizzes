import React, {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  LayoutGrid,
  LogOut,
  Play,
  RotateCcw,
  Trophy,
  Users,
  XCircle,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { useTranslation } from '../../context/I18nContext';
import {
  getQuizMetaById,
  getQuizTitle,
  loadQuizById,
  resolveQuizEntity,
} from '../../data/tests/catalog';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import type { EntityStatus, QuizConfig, QuizEntity } from '../../types/quiz';
import { getAcceptedAnswers, isAnswerMatch } from '../../utils/textMatch';
import {
  MapCanvas,
  type MapCanvasHandle,
  type MapClickPayload,
} from '../../components/map/MapCanvas';
import type { FlagDrawerHandle } from '../../components/game/FlagDrawer';
import {
  Button,
  Card,
  ConfirmExitModal,
  FlagBadge,
  FloatingHud,
} from '../../components/ui';
import { Header } from '../../components/layout/Header';
import {
  calculateDrawPoints,
  calculateKahootPoints,
  formatRoomCode,
  loadLiveSession,
  normalizeRoomCode,
  type GameFinishedPayload,
  type LiveGameMode,
  type LivePhase,
  type LivePlayer,
  type LiveSettings,
  type PlayerAnswerPayload,
  type QuestionRevealPayload,
  type QuestionStartPayload,
  type RoomMetaPayload,
} from './types';
import {
  sanitizeAvatarUrl,
  sanitizeNickname,
  signHostMessage,
  validateAnswer,
  validateFinished,
  validateQuestionStart,
  validateReveal,
  validateRoomMeta,
  verifyHostMessage,
  type HostEvent,
} from './security';

const FlagDrawer = lazy(() =>
  import('../../components/game/FlagDrawer').then((m) => ({ default: m.FlagDrawer }))
);

function sanitizeId(v: unknown): string {
  return typeof v === 'string' && /^[A-Za-z0-9_\-.:]{1,64}$/.test(v) ? v : '';
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const LiveRoomScreen: React.FC = () => {
  const { roomCode: rawCode } = useParams<{ roomCode: string }>();
  const navigate = useNavigate();
  const { lang, t, getEntity: getGlobalEntity, toPath, ensureEntitiesLoaded } = useTranslation();

  useEffect(() => {
    ensureEntitiesLoaded();
  }, [ensureEntitiesLoaded]);

  const code = normalizeRoomCode(rawCode ?? '');
  const session = useMemo(() => {
    if (!code) return null;
    const s = loadLiveSession(code);
    if (!s) return null;
    // Players must know the host's public key (from game_rooms) to verify host-only events.
    if (s.role === 'player' && !s.hostPublicKey) return null;
    if (s.role === 'host' && (!s.hostPublicKey || !s.hostPrivateKey)) return null;
    return s;
  }, [code]);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const mapRef = useRef<MapCanvasHandle | null>(null);
  const flagDrawerRef = useRef<FlagDrawerHandle | null>(null);
  const typeInputRef = useRef<HTMLInputElement | null>(null);
  const questionStartLocalRef = useRef<number>(0);

  // --- Security state: host signing + replay/duplicate protection ---
  const hostSendChainRef = useRef<Promise<void>>(Promise.resolve());
  const hostSeqRef = useRef(0);
  const lastSeenHostSeqRef = useRef(0);
  const hostVerifyChainRef = useRef<Promise<void>>(Promise.resolve());
  const answeredKeysRef = useRef<Set<string>>(new Set());
  const activeQuestionRef = useRef<QuestionStartPayload | null>(null);

  /** Signs and broadcasts a host-only event. No-op for anyone who isn't the room's host. */
  const sendHostEvent = useCallback(
    (event: HostEvent, body: unknown) => {
      if (!session || session.role !== 'host' || !session.hostPrivateKey) return;
      const privateKey = session.hostPrivateKey;
      hostSendChainRef.current = hostSendChainRef.current.then(async () => {
        const channel = channelRef.current;
        if (!channel) return;
        const seq = Math.max(hostSeqRef.current + 1, Date.now());
        hostSeqRef.current = seq;
        const envelope = await signHostMessage(privateKey, code, event, seq, body);
        await channel.send({ type: 'broadcast', event, payload: envelope });
      });
    },
    [session, code]
  );

  const [testId, setTestId] = useState<string | undefined>(session?.testId);
  const [settings, setSettings] = useState<LiveSettings | undefined>(session?.settings);
  const [quiz, setQuiz] = useState<QuizConfig | null>(null);

  const getEntity = useCallback(
    (id: string) => resolveQuizEntity(quiz, id, lang, getGlobalEntity),
    [quiz, lang, getGlobalEntity]
  );

  const testMeta = testId ? getQuizMetaById(testId) : undefined;
  const resolvedTestTitle = testMeta
    ? getQuizTitle(testMeta, lang, t)
    : testId
    ? t(`tests.${testId}.title`)
    : '';

  const [phase, setPhase] = useState<LivePhase>('lobby');
  const [connectedPlayers, setConnectedPlayers] = useState<LivePlayer[]>([]);
  const [scoresMap, setScoresMap] = useState<Record<string, LivePlayer>>({});

  // Refs to avoid stale closures inside Realtime callbacks
  const phaseRef = useRef<LivePhase>(phase);
  phaseRef.current = phase;
  const scoresMapRef = useRef<Record<string, LivePlayer>>(scoresMap);
  scoresMapRef.current = scoresMap;
  const connectedPlayersRef = useRef<LivePlayer[]>(connectedPlayers);
  connectedPlayersRef.current = connectedPlayers;

  const [questionQueue, setQuestionQueue] = useState<QuizEntity[]>([]);
  const [activeQuestion, setActiveQuestion] = useState<QuestionStartPayload | null>(null);
  const [timeLeftSec, setTimeLeftSec] = useState<number>(0);
  const [roundAnswers, setRoundAnswers] = useState<Record<string, PlayerAnswerPayload>>({});

  // Player-local answer state across all 3 modes
  const [myAnswer, setMyAnswer] = useState<{
    clickedId: string;
    isCorrect: boolean;
    points: number;
    similarity?: number;
    drawingDataUrl?: string;
  } | null>(null);
  const myAnswerRef = useRef(myAnswer);
  myAnswerRef.current = myAnswer;

  const [typeInput, setTypeInput] = useState('');
  const [typeErrorShake, setTypeErrorShake] = useState(false);

  // Reveal, podium, copy & exit confirmation state
  const [revealData, setRevealData] = useState<QuestionRevealPayload | null>(null);
  const [podiumData, setPodiumData] = useState<GameFinishedPayload | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [exitModalOpen, setExitModalOpen] = useState(false);

  const isHost = session?.role === 'host';
  const activeMode: LiveGameMode = activeQuestion?.mode ?? settings?.mode ?? 'click';

  // Protect against accidental tab close/reload while room is active
  useEffect(() => {
    if (phase === 'podium') return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [phase]);

  // Load quiz config once testId is known
  useEffect(() => {
    if (!testId) return;
    let active = true;
    loadQuizById(testId).then((loaded) => {
      if (active) setQuiz(loaded);
    });
    return () => {
      active = false;
    };
  }, [testId]);

  // Autofocus input in type_targeted mode
  useEffect(() => {
    if (!isHost && phase === 'question' && activeMode === 'type_targeted' && !myAnswer) {
      typeInputRef.current?.focus();
    }
  }, [isHost, phase, activeMode, activeQuestion?.entityId, myAnswer]);

  const buildLeaderboard = useCallback(
    (map: Record<string, LivePlayer>, present: LivePlayer[]): LivePlayer[] => {
      const merged: Record<string, LivePlayer> = { ...map };
      for (const p of present) {
        if (!merged[p.id]) {
          merged[p.id] = p;
        }
      }
      return Object.values(merged).sort((a, b) => b.score - a.score);
    },
    []
  );

  // Subscribe to Supabase Realtime channel (Presence + Broadcast)
  useEffect(() => {
    if (!supabase || !session || !code) return;

    const channel = supabase.channel(`anomy-live-${code}`, {
      config: {
        presence: { key: session.playerId },
        broadcast: { self: true },
      },
    });

    const hostPublicKey = session.hostPublicKey as string;

    /** Verifies the host's signature + sequence number (replay protection) before applying. */
    const onHostEvent = (event: HostEvent, payload: unknown, apply: (body: unknown) => void) => {
      hostVerifyChainRef.current = hostVerifyChainRef.current.then(async () => {
        const verified = await verifyHostMessage(hostPublicKey, code, event, payload);
        if (!verified) return;
        if (verified.seq <= lastSeenHostSeqRef.current) return;
        lastSeenHostSeqRef.current = verified.seq;
        apply(verified.body);
      });
    };

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState<{
          id: string;
          nickname: string;
          avatarUrl?: string | null;
          role: 'host' | 'player';
        }>();

        const list: LivePlayer[] = [];
        for (const entries of Object.values(state)) {
          for (const entry of entries) {
            if (entry.role === 'player') {
              list.push({
                id: sanitizeId(entry.id),
                nickname: sanitizeNickname(entry.nickname, 'Player'),
                avatarUrl: sanitizeAvatarUrl(entry.avatarUrl),
                score: 0,
                correctCount: 0,
              });
            }
          }
        }
        setConnectedPlayers(list.filter((p) => p.id));

        if (session.role === 'host' && session.testId && session.settings) {
          sendHostEvent('room_meta', {
            testId: session.testId,
            settings: session.settings,
            phase: phaseRef.current,
          } satisfies RoomMetaPayload);
        }
      })
      .on('broadcast', { event: 'room_meta' }, ({ payload }) => {
        onHostEvent('room_meta', payload, (body) => {
          const meta = validateRoomMeta(body);
          if (!meta) return;
          setTestId(meta.testId);
          setSettings(meta.settings);
        });
      })
      .on('broadcast', { event: 'question_start' }, ({ payload }) => {
        onHostEvent('question_start', payload, (body) => {
          const q = validateQuestionStart(body);
          if (!q) return;
          answeredKeysRef.current = new Set();
          activeQuestionRef.current = q;
          phaseRef.current = 'question';
          setTestId(q.testId);
          setActiveQuestion(q);
          setTimeLeftSec(q.durationSec);
          questionStartLocalRef.current = Date.now();
          setRoundAnswers({});
          setMyAnswer(null);
          setTypeInput('');
          setRevealData(null);
          setPhase('question');
        });
      })
      .on('broadcast', { event: 'player_answer' }, ({ payload }) => {
        const raw = validateAnswer(payload);
        const aq = activeQuestionRef.current;
        if (!raw || !aq || phaseRef.current !== 'question') return;
        if (raw.questionIndex !== aq.questionIndex) return;
        // Only players currently present in the room may answer
        if (!connectedPlayersRef.current.some((p) => p.id === raw.playerId)) return;
        // One answer per player per round (replays / double submits are ignored)
        const key = `${raw.questionIndex}:${raw.playerId}`;
        if (answeredKeysRef.current.has(key)) return;
        answeredKeysRef.current.add(key);

        // Normalise the claim so a tampered packet can never exceed what the mode allows
        const ans: PlayerAnswerPayload = { ...raw };
        if (aq.mode === 'draw_flag') {
          const sim = ans.similarity ?? 0;
          ans.points = Math.min(ans.points, Math.min(1000, Math.round(sim * 10) + 50));
          ans.isCorrect = sim >= 60;
        } else {
          ans.isCorrect = ans.isCorrect && ans.clickedEntityId === aq.entityId;
          if (!ans.isCorrect) {
            ans.points = 0;
          } else if (session.role === 'host') {
            // Host is the scoring authority: use its own clock, not the player's claim.
            ans.points = calculateKahootPoints(
              Date.now() - questionStartLocalRef.current,
              aq.durationSec
            );
          } else {
            ans.points = Math.max(500, Math.min(1000, ans.points));
          }
        }

        setRoundAnswers((prev) => {
          if (prev[ans.playerId]) return prev;
          return { ...prev, [ans.playerId]: ans };
        });
        setScoresMap((prev) => {
          const existing = prev[ans.playerId] ?? {
            id: ans.playerId,
            nickname: ans.nickname,
            score: 0,
            correctCount: 0,
          };
          return {
            ...prev,
            [ans.playerId]: {
              ...existing,
              score: existing.score + ans.points,
              correctCount: existing.correctCount + (ans.isCorrect ? 1 : 0),
              lastPoints: ans.points,
            },
          };
        });
      })
      .on('broadcast', { event: 'question_reveal' }, ({ payload }) => {
        onHostEvent('question_reveal', payload, (body) => {
          const rev = validateReveal(body);
          if (!rev) return;
          setRevealData(rev);
          phaseRef.current = 'reveal';
          setPhase('reveal');
        });
      })
      .on('broadcast', { event: 'game_finished' }, ({ payload }) => {
        onHostEvent('game_finished', payload, (body) => {
          const fin = validateFinished(body);
          if (!fin) return;
          setPodiumData(fin);
          setPhase('podium');
        });
      })
      .on('broadcast', { event: 'game_restart' }, ({ payload }) => {
        onHostEvent('game_restart', payload, () => {
          answeredKeysRef.current = new Set();
          activeQuestionRef.current = null;
          setScoresMap({});
          setRoundAnswers({});
          setMyAnswer(null);
          setTypeInput('');
          setActiveQuestion(null);
          setRevealData(null);
          setPodiumData(null);
          setPhase('lobby');
        });
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            id: session.playerId,
            nickname: session.nickname,
            avatarUrl: session.avatarUrl ?? null,
            role: session.role,
          });
        }
      });

    channelRef.current = channel;

    return () => {
      void supabase?.removeChannel(channel);
      channelRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, session]);

  // Countdown timer during 'question' phase
  useEffect(() => {
    if (phase !== 'question' || !activeQuestion) return;
    const interval = window.setInterval(() => {
      const elapsedSec = Math.floor((Date.now() - questionStartLocalRef.current) / 1000);
      const remaining = Math.max(0, activeQuestion.durationSec - elapsedSec);
      setTimeLeftSec(remaining);
    }, 250);
    return () => window.clearInterval(interval);
  }, [phase, activeQuestion]);

  // Auto-submit player's in-progress flag drawing when timer reaches 0
  useEffect(() => {
    if (
      !isHost &&
      phase === 'question' &&
      activeMode === 'draw_flag' &&
      timeLeftSec === 0 &&
      !myAnswerRef.current
    ) {
      void flagDrawerRef.current?.submitNow();
    }
  }, [isHost, phase, activeMode, timeLeftSec]);

  const triggerReveal = useCallback(() => {
    if (!isHost || !channelRef.current || !activeQuestion || phaseRef.current !== 'question') return;
    const leaderboard = buildLeaderboard(scoresMapRef.current, connectedPlayersRef.current);
    sendHostEvent('question_reveal', {
      questionIndex: activeQuestion.questionIndex,
      correctEntityId: activeQuestion.entityId,
      leaderboard,
    } satisfies QuestionRevealPayload);
  }, [isHost, activeQuestion, buildLeaderboard, sendHostEvent]);

  // Host triggers reveal when timer hits 0 (with tiny buffer in draw_flag for auto-submit) or all answered
  useEffect(() => {
    if (!isHost || phase !== 'question' || !activeQuestion) return;
    const answeredCount = Object.keys(roundAnswers).length;
    const allAnswered =
      connectedPlayers.length > 0 && answeredCount >= connectedPlayers.length;
    if (timeLeftSec <= 0 || allAnswered) {
      const delayMs = !allAnswered && activeQuestion.mode === 'draw_flag' ? 950 : 350;
      const timer = window.setTimeout(() => {
        triggerReveal();
      }, delayMs);
      return () => window.clearTimeout(timer);
    }
  }, [
    isHost,
    phase,
    activeQuestion,
    timeLeftSec,
    roundAnswers,
    connectedPlayers.length,
    triggerReveal,
  ]);

  if (!isSupabaseConfigured || !code) {
    return <Navigate to={toPath('/quizzes')} replace />;
  }

  if (!session) {
    return <Navigate to={toPath(`/live/join/${code}`)} replace />;
  }

  const joinUrl = `${window.location.origin}${toPath(`/live/join/${code}`)}`;

  const handleConfirmExit = () => {
    setExitModalOpen(false);
    if (channelRef.current && supabase) {
      void supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
    navigate(toPath('/quizzes'));
  };

  const handleCopyJoinLink = async () => {
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Ignore
    }
  };

  // Host starts game
  const handleStartGame = () => {
    if (!isHost || !quiz || !settings || !channelRef.current) return;
    const modeToUse: LiveGameMode = settings.mode ?? 'click';
    const eligible = quiz.entities.filter((entity) => {
      if (modeToUse === 'draw_flag' || settings.questionType === 'flag') {
        return Boolean(entity.flagCode || entity.flagUrl);
      }
      if (settings.questionType === 'capital') {
        return Boolean(getEntity(entity.id).capital);
      }
      return true;
    });
    const shuffled = shuffle(eligible.length > 0 ? eligible : quiz.entities);
    const limit =
      settings.questionCount === 'all'
        ? shuffled.length
        : Math.min(settings.questionCount, shuffled.length);
    const queue = shuffled.slice(0, limit);
    setQuestionQueue(queue);

    const initialScores: Record<string, LivePlayer> = {};
    for (const p of connectedPlayers) {
      initialScores[p.id] = { ...p, score: 0, correctCount: 0, lastPoints: 0 };
    }
    setScoresMap(initialScores);

    if (supabase) {
      void supabase.from('game_rooms').update({ status: 'playing' }).eq('code', code);
    }

    const first = queue[0];
    if (!first) return;
    sendHostEvent('question_start', {
      testId: quiz.id,
      mode: modeToUse,
      questionIndex: 0,
      totalQuestions: queue.length,
      entityId: first.id,
      flagCode: first.flagCode,
      flagUrl: first.flagUrl,
      hasComplexEmblem: first.hasComplexEmblem,
      durationSec: settings.timePerQuestion,
      questionType: modeToUse === 'draw_flag' ? 'flag' : settings.questionType,
      startedAt: Date.now(),
    } satisfies QuestionStartPayload);
  };

  const handleNextQuestion = () => {
    if (!isHost || !quiz || !settings || !channelRef.current || !activeQuestion) return;
    const nextIdx = activeQuestion.questionIndex + 1;

    if (nextIdx >= questionQueue.length) {
      const leaderboard = buildLeaderboard(scoresMapRef.current, connectedPlayersRef.current);
      if (supabase) {
        void supabase.from('game_rooms').update({ status: 'finished' }).eq('code', code);
      }
      sendHostEvent('game_finished', {
        leaderboard,
        totalQuestions: questionQueue.length,
      } satisfies GameFinishedPayload);
      return;
    }

    const nextEntity = questionQueue[nextIdx];
    const modeToUse: LiveGameMode = settings.mode ?? 'click';
    sendHostEvent('question_start', {
      testId: quiz.id,
      mode: modeToUse,
      questionIndex: nextIdx,
      totalQuestions: questionQueue.length,
      entityId: nextEntity.id,
      flagCode: nextEntity.flagCode,
      flagUrl: nextEntity.flagUrl,
      hasComplexEmblem: nextEntity.hasComplexEmblem,
      durationSec: settings.timePerQuestion,
      questionType: modeToUse === 'draw_flag' ? 'flag' : settings.questionType,
      startedAt: Date.now(),
    } satisfies QuestionStartPayload);
  };

  const handleRestartRoom = () => {
    if (!isHost || !channelRef.current) return;
    if (supabase) {
      void supabase.from('game_rooms').update({ status: 'lobby' }).eq('code', code);
    }
    sendHostEvent('game_restart', {});
  };

  // Mode 1: Player clicks country on map
  const handlePlayerMapClick = ({ entityId }: MapClickPayload) => {
    if (
      isHost ||
      phase !== 'question' ||
      activeMode !== 'click' ||
      !activeQuestion ||
      myAnswer ||
      !channelRef.current
    ) {
      return;
    }
    const elapsedMs = Date.now() - questionStartLocalRef.current;
    const isCorrect = entityId === activeQuestion.entityId;
    const points = isCorrect
      ? calculateKahootPoints(elapsedMs, activeQuestion.durationSec)
      : 0;

    setMyAnswer({ clickedId: entityId, isCorrect, points });

    void channelRef.current.send({
      type: 'broadcast',
      event: 'player_answer',
      payload: {
        playerId: session.playerId,
        nickname: session.nickname,
        questionIndex: activeQuestion.questionIndex,
        clickedEntityId: entityId,
        isCorrect,
        points,
      } satisfies PlayerAnswerPayload,
    });
  };

  // Mode 2: Player submits text answer in type_targeted
  const handlePlayerTypeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      isHost ||
      phase !== 'question' ||
      activeMode !== 'type_targeted' ||
      !activeQuestion ||
      myAnswer ||
      !channelRef.current ||
      !typeInput.trim()
    ) {
      return;
    }

    const loc = getEntity(activeQuestion.entityId);
    const accepted = getAcceptedAnswers(loc, activeQuestion.questionType);
    if (isAnswerMatch(typeInput, accepted, true)) {
      const elapsedMs = Date.now() - questionStartLocalRef.current;
      const points = calculateKahootPoints(elapsedMs, activeQuestion.durationSec);
      setMyAnswer({ clickedId: activeQuestion.entityId, isCorrect: true, points });
      setTypeInput('');

      void channelRef.current.send({
        type: 'broadcast',
        event: 'player_answer',
        payload: {
          playerId: session.playerId,
          nickname: session.nickname,
          questionIndex: activeQuestion.questionIndex,
          clickedEntityId: activeQuestion.entityId,
          isCorrect: true,
          points,
        } satisfies PlayerAnswerPayload,
      });
    } else {
      setTypeErrorShake(true);
      window.setTimeout(() => setTypeErrorShake(false), 260);
    }
  };

  // Mode 3: Player submits drawn flag (manually or auto on timeout)
  const handlePlayerDrawSubmit = useCallback(
    ({ similarity, drawingDataUrl }: { similarity: number; drawingDataUrl: string }) => {
      if (
        isHost ||
        phaseRef.current !== 'question' ||
        !activeQuestion ||
        myAnswerRef.current ||
        !channelRef.current
      ) {
        return;
      }

      const elapsedMs = Date.now() - questionStartLocalRef.current;
      const points = calculateDrawPoints(similarity, elapsedMs, activeQuestion.durationSec);
      const isCorrect = similarity >= 60;

      setMyAnswer({
        clickedId: activeQuestion.entityId,
        isCorrect,
        points,
        similarity,
        drawingDataUrl,
      });

      void channelRef.current.send({
        type: 'broadcast',
        event: 'player_answer',
        payload: {
          playerId: session.playerId,
          nickname: session.nickname,
          questionIndex: activeQuestion.questionIndex,
          clickedEntityId: activeQuestion.entityId,
          isCorrect,
          points,
          similarity,
        } satisfies PlayerAnswerPayload,
      });
    },
    [isHost, activeQuestion, session.playerId, session.nickname]
  );

  // Map statuses for question & reveal phases
  const entityStatuses = useMemo(() => {
    const statuses: Record<string, EntityStatus> = {};
    if (!quiz) return statuses;

    if (phase === 'reveal' && revealData) {
      statuses[revealData.correctEntityId] = 'correct';
      if (myAnswer && !myAnswer.isCorrect && activeMode === 'click') {
        statuses[myAnswer.clickedId] = 'wrong';
      }
    } else if (phase === 'question' && activeQuestion) {
      if (activeMode === 'type_targeted' || activeMode === 'draw_flag') {
        statuses[activeQuestion.entityId] = myAnswer?.isCorrect ? 'correct' : 'target';
      } else if (myAnswer) {
        statuses[myAnswer.clickedId] = myAnswer.isCorrect ? 'correct' : 'wrong';
      }
    }
    return statuses;
  }, [quiz, phase, revealData, activeQuestion, activeMode, myAnswer]);

  const exitConfirmModal = (
    <ConfirmExitModal
      open={exitModalOpen}
      description={isHost ? t('exitModal.hostDescription') : t('exitModal.description')}
      onCancel={() => setExitModalOpen(false)}
      onConfirm={handleConfirmExit}
    />
  );

  // ============================================================================
  // PHASE 1: LOBBY
  // ============================================================================
  if (phase === 'lobby') {
    return (
      <div className="min-h-screen flex flex-col bg-bg">
        <Header onLogoClick={() => setExitModalOpen(true)} />
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 animate-page-enter">
          {isHost ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left: PIN + QR Code */}
              <Card padding="lg" className="flex flex-col items-center text-center space-y-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-text-muted">
                    {t('live.roomPin')}
                  </p>
                  <p className="mt-1 text-4xl sm:text-5xl font-extrabold tracking-[0.16em] text-accent tabular-nums">
                    {formatRoomCode(code)}
                  </p>
                  {resolvedTestTitle && (
                    <p className="mt-1.5 text-sm font-medium text-text-secondary">
                      {resolvedTestTitle} · {t(`lobby.modes.${activeMode}`)}
                    </p>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-white border border-border shadow-sm">
                  <QRCodeSVG value={joinUrl} size={184} level="M" />
                </div>

                <Button variant="secondary" size="md" fullWidth onClick={handleCopyJoinLink}>
                  {copiedLink ? (
                    <>
                      <Check className="w-4 h-4 text-success-text" />
                      <span className="text-success-text">{t('results.share.copied')}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>{t('live.copyJoinLink')}</span>
                    </>
                  )}
                </Button>
              </Card>

              {/* Right: Live Connected Players + Start */}
              <Card padding="lg" className="flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-accent" />
                      <h2 className="text-base font-bold text-text-primary">
                        {t('live.playersJoined', { count: connectedPlayers.length })}
                      </h2>
                    </div>
                  </div>

                  {connectedPlayers.length === 0 ? (
                    <div className="py-10 text-center text-sm text-text-muted border border-dashed border-border rounded-lg">
                      {t('live.waitingForPlayers')}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2 max-h-64 overflow-y-auto">
                      {connectedPlayers.map((p) => (
                        <span
                          key={p.id}
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-pill bg-surface-muted border border-border text-sm font-medium text-text-primary animate-hint-pop"
                        >
                          {p.avatarUrl ? (
                            <img
                              src={p.avatarUrl}
                              alt={p.nickname}
                              className="w-5 h-5 rounded-full object-cover"
                            />
                          ) : (
                            <span className="w-5 h-5 rounded-full bg-accent-soft-bg text-accent text-xs font-bold flex items-center justify-center">
                              {p.nickname.charAt(0).toUpperCase()}
                            </span>
                          )}
                          <span>{p.nickname}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2.5 pt-2 border-t border-border">
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    onClick={handleStartGame}
                    disabled={!quiz || connectedPlayers.length === 0}
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>{t('live.startGame')}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    fullWidth
                    onClick={() => setExitModalOpen(true)}
                  >
                    {t('game.exit')}
                  </Button>
                </div>
              </Card>
            </div>
          ) : (
            <div className="max-w-md mx-auto mt-6">
              <Card padding="lg" className="text-center space-y-5">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-success-soft text-success-text mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-text-primary">
                    {t('live.youAreIn')}
                  </h1>
                  <p className="mt-1.5 text-sm text-text-secondary">
                    {t('live.waitingForHost')}
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-surface-muted/70 border border-border flex items-center justify-between text-sm">
                  <span className="text-text-muted">{t('live.roomPin')}</span>
                  <span className="font-bold text-accent tracking-widest tabular-nums">
                    {formatRoomCode(code)}
                  </span>
                </div>
                <p className="text-xs text-text-muted">
                  {session.nickname} · {t('live.playersJoined', { count: connectedPlayers.length })}
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setExitModalOpen(true)}
                >
                  {t('game.exit')}
                </Button>
              </Card>
            </div>
          )}
        </main>
        {exitConfirmModal}
      </div>
    );
  }

  // ============================================================================
  // PHASE 4: FINAL PODIUM (no exit confirmation needed — game finished)
  // ============================================================================
  if (phase === 'podium' && podiumData) {
    const top3 = podiumData.leaderboard.slice(0, 3);
    const rest = podiumData.leaderboard.slice(3);
    const podiumOrder = [top3[1], top3[0], top3[2]];

    return (
      <div className="min-h-screen flex flex-col bg-bg">
        <Header />
        <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 animate-page-enter">
          <Card padding="lg" className="space-y-8">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent-soft-bg text-accent border border-accent-border">
                <Trophy className="w-6 h-6" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">
                {t('live.podiumTitle')}
              </h1>
              {resolvedTestTitle && (
                <p className="text-sm text-text-secondary">{resolvedTestTitle}</p>
              )}
            </div>

            <div className="grid grid-cols-3 items-end gap-3 pt-4">
              {podiumOrder.map((player, visualIdx) => {
                const rank = visualIdx === 1 ? 1 : visualIdx === 0 ? 2 : 3;
                const heightClass =
                  rank === 1 ? 'h-36 sm:h-40' : rank === 2 ? 'h-28 sm:h-32' : 'h-24 sm:h-28';
                const accentClass =
                  rank === 1
                    ? 'bg-accent-soft-bg border-accent text-accent'
                    : 'bg-surface-muted border-border text-text-secondary';

                if (!player) return <div key={`empty-${rank}`} />;

                const accuracy =
                  podiumData.totalQuestions > 0
                    ? Math.round((player.correctCount / podiumData.totalQuestions) * 100)
                    : 0;

                return (
                  <div
                    key={player.id}
                    className="flex flex-col items-center text-center animate-hint-pop"
                  >
                    {rank === 1 && <Crown className="w-6 h-6 text-accent mb-1" />}
                    <span className="text-xs sm:text-sm font-bold text-text-primary truncate max-w-full px-1">
                      {player.nickname}
                    </span>
                    <span className="text-[11px] text-text-muted tabular-nums mb-2">
                      {player.score} pts · {accuracy}%
                    </span>
                    <div
                      className={`w-full ${heightClass} rounded-t-xl border-2 ${accentClass} flex items-center justify-center text-2xl sm:text-3xl font-extrabold`}
                    >
                      #{rank}
                    </div>
                  </div>
                );
              })}
            </div>

            {rest.length > 0 && (
              <div className="divide-y divide-border rounded-lg border border-border overflow-hidden">
                {rest.map((player, i) => (
                  <div
                    key={player.id}
                    className="px-4 py-2.5 flex items-center justify-between text-sm bg-surface"
                  >
                    <span className="font-medium text-text-primary">
                      #{i + 4} {player.nickname}
                    </span>
                    <span className="font-bold text-text-secondary tabular-nums">
                      {player.score} pts
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              {isHost && (
                <Button variant="primary" size="lg" fullWidth onClick={handleRestartRoom}>
                  <RotateCcw className="w-4 h-4" />
                  {t('results.playAgain')}
                </Button>
              )}
              <Button
                variant={isHost ? 'secondary' : 'primary'}
                size="lg"
                fullWidth
                onClick={() => navigate(toPath('/quizzes'))}
              >
                <LayoutGrid className="w-4 h-4" />
                {t('results.backToMenu')}
              </Button>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  // ============================================================================
  // PHASE 2 & 3: QUESTION + REVEAL & TOP 5 LEADERBOARD
  // ============================================================================
  const currentEntity: QuizEntity | null = activeQuestion
    ? quiz?.entities.find((e) => e.id === activeQuestion.entityId) ?? {
        id: activeQuestion.entityId,
        flagCode: activeQuestion.flagCode,
        flagUrl: activeQuestion.flagUrl,
        hasComplexEmblem: activeQuestion.hasComplexEmblem,
      }
    : null;
  const currentLoc = activeQuestion ? getEntity(activeQuestion.entityId) : null;
  const timeProgress =
    activeQuestion && activeQuestion.durationSec > 0
      ? Math.max(0, Math.min(100, (timeLeftSec / activeQuestion.durationSec) * 100))
      : 0;
  const answeredCount = Object.keys(roundAnswers).length;
  const myRank = revealData
    ? revealData.leaderboard.findIndex((p) => p.id === session.playerId) + 1
    : 0;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[var(--map-water)]">
      {/* Countdown progress bar */}
      <div className="fixed top-0 left-0 right-0 h-1.5 bg-border/40 z-30 pointer-events-none">
        <div
          className="h-full bg-accent transition-all duration-300"
          style={{ width: `${phase === 'question' ? timeProgress : 0}%` }}
        />
      </div>

      {/* Interactive Map */}
      {quiz?.mapSource && (
        <MapCanvas
          ref={mapRef}
          mapSource={quiz.mapSource}
          entities={quiz.entities}
          entityStatuses={entityStatuses}
          interactive={!isHost && phase === 'question' && activeMode === 'click' && !myAnswer}
          onEntityClick={handlePlayerMapClick}
        />
      )}

      {/* TOP HUD */}
      <div className="pointer-events-none absolute top-3.5 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 z-20 flex flex-wrap items-start justify-between gap-2.5">
        {activeQuestion && currentLoc && (
          <FloatingHud className="pointer-events-auto max-w-md">
            <div
              key={activeQuestion.entityId}
              className="flex items-center gap-3 animate-question-enter"
            >
              {activeMode === 'draw_flag' ? (
                <div>
                  <p className="text-xs text-text-muted">
                    {isHost ? t('live.hostDrawWaiting') : t('game.drawFlagPrompt')}
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-text-primary leading-tight mt-0.5">
                    {currentLoc.name}
                  </p>
                  <p className="text-[11px] font-semibold text-accent mt-0.5 tabular-nums">
                    {activeQuestion.questionIndex + 1} / {activeQuestion.totalQuestions}
                  </p>
                </div>
              ) : activeMode === 'type_targeted' ? (
                <div>
                  <p className="text-xs text-text-muted">
                    {activeQuestion.questionType === 'capital'
                      ? t('game.typeCapitalPrompt')
                      : t('game.typeNamePrompt')}
                  </p>
                  <p className="text-xs font-semibold text-accent mt-1 tabular-nums">
                    {activeQuestion.questionIndex + 1} / {activeQuestion.totalQuestions}
                  </p>
                </div>
              ) : activeQuestion.questionType === 'flag' ? (
                <>
                  <FlagBadge
                    flagCode={activeQuestion.flagCode ?? currentEntity?.flagCode}
                    flagUrl={activeQuestion.flagUrl ?? currentEntity?.flagUrl}
                    alt={t('game.findFlagOnMap')}
                    size="xl"
                  />
                  <div>
                    <p className="text-xs text-text-muted">{t('game.findFlagOnMap')}</p>
                    <p className="text-xs font-semibold text-accent mt-1 tabular-nums">
                      {activeQuestion.questionIndex + 1} / {activeQuestion.totalQuestions}
                    </p>
                  </div>
                </>
              ) : (
                <div>
                  <p className="text-xs text-text-muted">
                    {activeQuestion.questionType === 'capital'
                      ? t('game.findCapitalOnMap')
                      : t('game.findOnMap')}
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-text-primary leading-tight mt-0.5">
                    {activeQuestion.questionType === 'capital'
                      ? currentLoc.capital ?? currentLoc.name
                      : currentLoc.name}
                  </p>
                  <p className="text-[11px] font-semibold text-accent mt-0.5 tabular-nums">
                    {activeQuestion.questionIndex + 1} / {activeQuestion.totalQuestions}
                  </p>
                </div>
              )}
            </div>
          </FloatingHud>
        )}

        <FloatingHud padding="sm" className="pointer-events-auto flex items-center gap-3">
          {activeQuestion && (
            <div className="text-center px-1">
              <span className="block text-[10px] uppercase tracking-wider text-text-muted">
                {t('results.timeLabel')}
              </span>
              <span className="text-base font-extrabold text-accent tabular-nums">
                {phase === 'question' ? `${timeLeftSec}s` : '0s'}
              </span>
            </div>
          )}

          {isHost && (
            <>
              <div className="h-6 w-px bg-border" />
              <div className="text-xs sm:text-sm font-semibold text-text-primary tabular-nums">
                {t('live.answeredCounter', {
                  answered: answeredCount,
                  total: connectedPlayers.length,
                })}
              </div>
              {phase === 'question' && (
                <Button variant="secondary" size="sm" onClick={triggerReveal}>
                  {t('live.showAnswer')}
                </Button>
              )}
            </>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={() => mapRef.current?.resetZoom()}
            title={t('game.resetZoom')}
            aria-label={t('game.resetZoom')}
            className="px-2"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExitModalOpen(true)}
            title={t('game.exit')}
            aria-label={t('game.exit')}
            className="px-2 text-text-secondary hover:text-danger-text"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </FloatingHud>
      </div>

      {/* PLAYER INPUT HUD: type_targeted mode */}
      {!isHost && phase === 'question' && activeMode === 'type_targeted' && !myAnswer && activeQuestion && (
        <div className="pointer-events-none absolute bottom-4 left-3 right-3 sm:bottom-6 z-20 flex justify-center">
          <FloatingHud
            padding="sm"
            className={`pointer-events-auto w-full max-w-md ${
              typeErrorShake ? 'animate-shake border-danger' : ''
            }`}
          >
            <form onSubmit={handlePlayerTypeSubmit} className="flex items-center gap-2">
              <input
                ref={typeInputRef}
                type="text"
                value={typeInput}
                onChange={(e) => setTypeInput(e.target.value)}
                placeholder={
                  activeQuestion.questionType === 'capital'
                    ? t('game.inputPlaceholderCapital')
                    : t('game.inputPlaceholderName')
                }
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                className="flex-1 px-3.5 py-2.5 text-sm sm:text-base bg-surface border border-border-strong rounded-md text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
              />
              <Button type="submit" variant="primary" size="md">
                {t('game.submit')}
              </Button>
            </form>
          </FloatingHud>
        </div>
      )}

      {/* PLAYER DRAW HUD: draw_flag mode */}
      {!isHost && phase === 'question' && activeMode === 'draw_flag' && !myAnswer && currentEntity && currentLoc && (
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 sm:bottom-5 z-20 flex justify-center">
          <Suspense fallback={null}>
            <FlagDrawer
              ref={flagDrawerRef}
              entity={currentEntity}
              countryName={currentLoc.name}
              liveMode
              onLiveSubmit={handlePlayerDrawSubmit}
            />
          </Suspense>
        </div>
      )}

      {/* Player immediate feedback banner after answering */}
      {!isHost && phase === 'question' && myAnswer && (
        <div className="pointer-events-none absolute bottom-5 left-4 right-4 z-20 flex justify-center">
          <FloatingHud className="animate-hint-pop flex items-center gap-2.5">
            {activeMode === 'draw_flag' && myAnswer.similarity !== undefined ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-accent" />
                <span className="text-sm font-bold text-text-primary">
                  {t('live.drawingSubmitted', {
                    similarity: myAnswer.similarity,
                    points: myAnswer.points,
                  })}{' '}
                  · {t('live.waitingOthers')}
                </span>
              </>
            ) : myAnswer.isCorrect ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-success-text" />
                <span className="text-sm font-bold text-success-text">
                  {t('live.answerAccepted')} +{myAnswer.points} pts · {t('live.waitingOthers')}
                </span>
              </>
            ) : (
              <>
                <XCircle className="w-5 h-5 text-danger-text" />
                <span className="text-sm font-semibold text-danger-text">
                  0 pts · {t('live.waitingOthers')}
                </span>
              </>
            )}
          </FloatingHud>
        </div>
      )}

      {/* REVEAL & TOP 5 LEADERBOARD OVERLAY */}
      {phase === 'reveal' && revealData && (
        <div className="pointer-events-none absolute bottom-4 left-3 right-3 sm:bottom-6 z-20 flex justify-center">
          <FloatingHud className="pointer-events-auto w-full max-w-md space-y-3.5 animate-slide-up">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                {(activeQuestion?.questionType === 'flag' || activeMode === 'draw_flag') && (
                  <FlagBadge
                    flagCode={activeQuestion?.flagCode ?? currentEntity?.flagCode}
                    flagUrl={activeQuestion?.flagUrl ?? currentEntity?.flagUrl}
                    alt={getEntity(revealData.correctEntityId).name}
                    size="md"
                  />
                )}
                <div className="min-w-0">
                  <p className="text-xs text-text-muted">{t('live.correctAnswer')}</p>
                  <p className="text-base font-bold text-success-text truncate">
                    {getEntity(revealData.correctEntityId).name}
                    {activeQuestion?.questionType === 'capital' &&
                      getEntity(revealData.correctEntityId).capital && (
                        <span className="text-text-secondary font-medium text-xs ml-1.5">
                          ({getEntity(revealData.correctEntityId).capital})
                        </span>
                      )}
                  </p>
                </div>
              </div>
              {!isHost && myRank > 0 && (
                <span className="px-3 py-1 rounded-pill text-xs font-bold bg-accent-soft-bg text-accent border border-accent-border shrink-0">
                  {t('live.yourRank', { rank: myRank })}
                </span>
              )}
            </div>

            {/* Side-by-side flag comparison for draw_flag players */}
            {!isHost && activeMode === 'draw_flag' && myAnswer?.drawingDataUrl && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <span className="block text-[11px] text-text-muted text-center">
                    {t('game.draw.yourDrawing')} ({myAnswer.similarity ?? 0}%)
                  </span>
                  <div className="aspect-[3/2] rounded-md overflow-hidden border border-border-strong bg-white">
                    <img
                      src={myAnswer.drawingDataUrl}
                      alt={t('game.draw.yourDrawing')}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <span className="block text-[11px] text-text-muted text-center">
                    {t('game.draw.originalFlag')}
                  </span>
                  <div className="aspect-[3/2] rounded-md overflow-hidden border border-border-strong bg-white flex items-center justify-center">
                    <FlagBadge
                      flagCode={activeQuestion?.flagCode ?? currentEntity?.flagCode}
                      flagUrl={activeQuestion?.flagUrl ?? currentEntity?.flagUrl}
                      alt={getEntity(revealData.correctEntityId).name}
                      className="!w-full !h-full !rounded-none !border-0 !shadow-none"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                {t('live.top5Title')}
              </p>
              <div className="space-y-1">
                {revealData.leaderboard.slice(0, 5).map((p, idx) => {
                  const isMe = p.id === session.playerId;
                  return (
                    <div
                      key={p.id}
                      className={`px-3 py-1.5 rounded-md flex items-center justify-between text-xs sm:text-sm ${
                        isMe
                          ? 'bg-accent-soft-bg border border-accent-border font-bold text-text-primary'
                          : 'bg-surface-muted/70 text-text-primary'
                      }`}
                    >
                      <span className="truncate">
                        #{idx + 1} {p.nickname}
                      </span>
                      <span className="font-bold tabular-nums shrink-0 ml-2">
                        {p.score} pts
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {isHost && (
              <Button variant="primary" size="md" fullWidth onClick={handleNextQuestion}>
                <span>
                  {activeQuestion &&
                  activeQuestion.questionIndex + 1 >= activeQuestion.totalQuestions
                    ? t('live.showPodium')
                    : t('live.nextQuestion')}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            )}
          </FloatingHud>
        </div>
      )}

      {exitConfirmModal}
    </div>
  );
};
