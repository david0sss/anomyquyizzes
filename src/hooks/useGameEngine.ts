import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  EntityLocalization,
  EntityResult,
  EntityStatus,
  GameSettings,
  QuizConfig,
  QuizEntity,
  ResultStatus,
} from '../types/quiz';
import { getAcceptedAnswers, isAnswerMatch } from '../utils/textMatch';
import type { MapClickPayload } from '../components/map/MapCanvas';

const MAX_CLICK_ATTEMPTS = 3;

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getClickOutcome(wrongAttemptsSoFar: number): { status: ResultStatus; score: number } {
  if (wrongAttemptsSoFar === 0) return { status: 'correct', score: 1.0 };
  if (wrongAttemptsSoFar === 1) return { status: 'retry2', score: 0.65 };
  return { status: 'retry3', score: 0.35 };
}

function getDrawFlagStatus(similarityPercent: number): ResultStatus {
  if (similarityPercent >= 80) return 'correct';
  if (similarityPercent >= 60) return 'retry2';
  if (similarityPercent >= 40) return 'retry3';
  return 'wrong';
}

export interface WrongClickTooltip {
  entityId: string;
  clientX: number;
  clientY: number;
}

export interface GameSummary {
  results: EntityResult[];
  totalCount: number;
  correctFirstTry: number;
  correctRetry2: number;
  correctRetry3: number;
  wrongCount: number;
  accuracyPercent: number;
  elapsedSeconds: number;
}

interface UseGameEngineOptions {
  quiz: QuizConfig;
  settings: GameSettings;
  getEntity: (id: string) => EntityLocalization;
  onFinish: (summary: GameSummary) => void;
  getElapsedSeconds: () => number;
}

export function useGameEngine({
  quiz,
  settings,
  getEntity,
  onFinish,
  getElapsedSeconds,
}: UseGameEngineOptions) {
  const [queue, setQueue] = useState<QuizEntity[]>(() => shuffleArray(quiz.entities));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [waitingForRevealClick, setWaitingForRevealClick] = useState(false);
  const [resultsMap, setResultsMap] = useState<Record<string, EntityResult>>({});
  const [flashErrorId, setFlashErrorId] = useState<string | null>(null);
  const [wrongTooltip, setWrongTooltip] = useState<WrongClickTooltip | null>(null);
  const [hintRevealed, setHintRevealed] = useState(false);
  const [skippedBanner, setSkippedBanner] = useState<string | null>(null);
  const [inputFeedback, setInputFeedback] = useState<'none' | 'error' | 'duplicate'>('none');
  const [blitzRevealed, setBlitzRevealed] = useState(false);

  const flashTimerRef = useRef<number | null>(null);
  const tooltipTimerRef = useRef<number | null>(null);
  const skippedTimerRef = useRef<number | null>(null);
  const inputFeedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
      if (tooltipTimerRef.current) window.clearTimeout(tooltipTimerRef.current);
      if (skippedTimerRef.current) window.clearTimeout(skippedTimerRef.current);
      if (inputFeedbackTimerRef.current) window.clearTimeout(inputFeedbackTimerRef.current);
    };
  }, []);

  const totalCount = quiz.entities.length;

  const currentEntity: QuizEntity | null =
    settings.mode === 'type_blitz' ? null : queue[currentIndex] ?? null;

  const answeredCount = Object.keys(resultsMap).length;
  const isLastQuestion = currentIndex >= queue.length - 1;

  const buildSummary = useCallback(
    (finalResultsMap: Record<string, EntityResult>): GameSummary => {
      const results = Object.values(finalResultsMap);
      let correctFirstTry = 0;
      let correctRetry2 = 0;
      let correctRetry3 = 0;
      let wrongCount = 0;
      let totalScore = 0;

      for (const r of results) {
        totalScore += r.score;
        if (r.status === 'correct') correctFirstTry++;
        else if (r.status === 'retry2') correctRetry2++;
        else if (r.status === 'retry3') correctRetry3++;
        else wrongCount++;
      }

      const accuracyPercent =
        totalCount > 0 ? Math.round((totalScore / totalCount) * 100) : 0;

      return {
        results,
        totalCount,
        correctFirstTry,
        correctRetry2,
        correctRetry3,
        wrongCount,
        accuracyPercent,
        elapsedSeconds: getElapsedSeconds(),
      };
    },
    [totalCount, getElapsedSeconds]
  );

  // Live average accuracy across answered items so far using exact score scale
  const liveAccuracy = useMemo(() => {
    const answered = Object.values(resultsMap);
    if (answered.length === 0) return 100;
    const sum = answered.reduce((acc, r) => acc + r.score, 0);
    return Math.round((sum / answered.length) * 100);
  }, [resultsMap]);

  // Compute map visual status for every entity
  const entityStatuses = useMemo(() => {
    const statuses: Record<string, EntityStatus> = {};

    for (const entity of quiz.entities) {
      const res = resultsMap[entity.id];
      if (res) {
        statuses[entity.id] = res.status;
      } else {
        statuses[entity.id] = 'idle';
      }
    }

    if (currentEntity) {
      if (settings.mode === 'click' && waitingForRevealClick) {
        statuses[currentEntity.id] = 'reveal';
      } else if (
        (settings.mode === 'type_targeted' || settings.mode === 'draw_flag') &&
        !resultsMap[currentEntity.id]
      ) {
        statuses[currentEntity.id] = 'target';
      }
    }

    return statuses;
  }, [quiz.entities, resultsMap, currentEntity, settings.mode, waitingForRevealClick]);

  const triggerErrorFlash = useCallback((entityId: string, clientX?: number, clientY?: number) => {
    setFlashErrorId(entityId);
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setFlashErrorId(null), 450);

    if (clientX !== undefined && clientY !== undefined) {
      setWrongTooltip({ entityId, clientX, clientY });
      if (tooltipTimerRef.current) window.clearTimeout(tooltipTimerRef.current);
      tooltipTimerRef.current = window.setTimeout(() => setWrongTooltip(null), 1500);
    }
  }, []);

  const triggerInputFeedback = useCallback((type: 'error' | 'duplicate') => {
    setInputFeedback(type);
    if (inputFeedbackTimerRef.current) window.clearTimeout(inputFeedbackTimerRef.current);
    inputFeedbackTimerRef.current = window.setTimeout(() => setInputFeedback('none'), 900);
  }, []);

  const advanceQueue = useCallback(
    (nextResultsMap: Record<string, EntityResult>) => {
      const nextIdx = currentIndex + 1;
      setAttempts(0);
      setWaitingForRevealClick(false);
      setHintRevealed(false);

      if (nextIdx >= queue.length) {
        onFinish(buildSummary(nextResultsMap));
      } else {
        setCurrentIndex(nextIdx);
      }
    },
    [currentIndex, queue.length, onFinish, buildSummary]
  );

  // Mode 1: Click on map (100% green / 65% yellow / 35% orange / 0% red)
  const handleMapClick = useCallback(
    ({ entityId, clientX, clientY }: MapClickPayload) => {
      if (settings.mode !== 'click' || !currentEntity) return;

      if (waitingForRevealClick) {
        if (entityId !== currentEntity.id) {
          triggerErrorFlash(entityId, clientX, clientY);
          return;
        }
        const nextResults: Record<string, EntityResult> = {
          ...resultsMap,
          [currentEntity.id]: {
            entityId: currentEntity.id,
            status: 'wrong',
            attempts: MAX_CLICK_ATTEMPTS,
            score: 0,
          },
        };
        setResultsMap(nextResults);
        advanceQueue(nextResults);
        return;
      }

      if (resultsMap[entityId]) return;

      if (entityId === currentEntity.id) {
        const { status, score } = getClickOutcome(attempts);
        const nextResults: Record<string, EntityResult> = {
          ...resultsMap,
          [currentEntity.id]: {
            entityId: currentEntity.id,
            status,
            attempts: attempts + 1,
            score,
          },
        };
        setResultsMap(nextResults);
        setWrongTooltip(null);
        advanceQueue(nextResults);
      } else {
        const nextAttempts = attempts + 1;
        setAttempts(nextAttempts);
        triggerErrorFlash(entityId, clientX, clientY);

        if (nextAttempts >= MAX_CLICK_ATTEMPTS) {
          setWaitingForRevealClick(true);
        }
      }
    },
    [
      settings.mode,
      currentEntity,
      waitingForRevealClick,
      resultsMap,
      attempts,
      advanceQueue,
      triggerErrorFlash,
    ]
  );

  // Mode 2: Type targeted
  const submitTargetedAnswer = useCallback(
    (rawInput: string): boolean => {
      if (settings.mode !== 'type_targeted' || !currentEntity) return false;
      const loc = getEntity(currentEntity.id);
      const candidates = getAcceptedAnswers(loc, settings.questionType);

      if (isAnswerMatch(rawInput, candidates, true)) {
        const penaltySteps = attempts + (hintRevealed ? 1 : 0);
        const outcome =
          penaltySteps === 0
            ? { status: 'correct' as ResultStatus, score: 1.0 }
            : penaltySteps === 1
            ? { status: 'retry2' as ResultStatus, score: 0.65 }
            : { status: 'retry3' as ResultStatus, score: 0.35 };

        const nextResults: Record<string, EntityResult> = {
          ...resultsMap,
          [currentEntity.id]: {
            entityId: currentEntity.id,
            status: outcome.status,
            attempts: attempts + 1,
            score: outcome.score,
          },
        };
        setResultsMap(nextResults);
        setInputFeedback('none');
        advanceQueue(nextResults);
        return true;
      }

      setAttempts((prev) => prev + 1);
      triggerInputFeedback('error');
      return false;
    },
    [
      settings.mode,
      settings.questionType,
      currentEntity,
      getEntity,
      attempts,
      hintRevealed,
      resultsMap,
      advanceQueue,
      triggerInputFeedback,
    ]
  );

  const revealHint = useCallback(() => {
    if (settings.mode !== 'type_targeted' || !currentEntity) return;
    setHintRevealed(true);
  }, [settings.mode, currentEntity]);

  const skipTargeted = useCallback(() => {
    if (settings.mode !== 'type_targeted' || !currentEntity) return;
    const loc = getEntity(currentEntity.id);
    const correctLabel =
      settings.questionType === 'capital' ? loc.capital ?? loc.name : loc.name;

    setSkippedBanner(correctLabel);
    if (skippedTimerRef.current) window.clearTimeout(skippedTimerRef.current);
    skippedTimerRef.current = window.setTimeout(() => setSkippedBanner(null), 2200);

    const nextResults: Record<string, EntityResult> = {
      ...resultsMap,
      [currentEntity.id]: {
        entityId: currentEntity.id,
        status: 'wrong',
        attempts: attempts + 1,
        score: 0,
      },
    };
    setResultsMap(nextResults);
    advanceQueue(nextResults);
  }, [
    settings.mode,
    settings.questionType,
    currentEntity,
    getEntity,
    resultsMap,
    attempts,
    advanceQueue,
  ]);

  // Mode 3: Type blitz
  const checkBlitzAnswer = useCallback(
    (rawInput: string, allowFuzzy: boolean): boolean => {
      if (settings.mode !== 'type_blitz' || blitzRevealed) return false;
      if (!rawInput.trim()) return false;

      for (const entity of quiz.entities) {
        if (resultsMap[entity.id]) continue;
        const loc = getEntity(entity.id);
        const candidates = getAcceptedAnswers(loc, settings.questionType);
        if (isAnswerMatch(rawInput, candidates, allowFuzzy)) {
          const nextResults: Record<string, EntityResult> = {
            ...resultsMap,
            [entity.id]: {
              entityId: entity.id,
              status: 'correct',
              attempts: 1,
              score: 1.0,
            },
          };
          setResultsMap(nextResults);
          setInputFeedback('none');

          if (Object.keys(nextResults).length >= quiz.entities.length) {
            onFinish(buildSummary(nextResults));
          }
          return true;
        }
      }

      if (allowFuzzy) {
        const alreadyGuessed = quiz.entities.some((entity) => {
          if (!resultsMap[entity.id]) return false;
          const loc = getEntity(entity.id);
          const candidates = getAcceptedAnswers(loc, settings.questionType);
          return isAnswerMatch(rawInput, candidates, true);
        });

        triggerInputFeedback(alreadyGuessed ? 'duplicate' : 'error');
      }

      return false;
    },
    [
      settings.mode,
      settings.questionType,
      blitzRevealed,
      quiz.entities,
      resultsMap,
      getEntity,
      onFinish,
      buildSummary,
      triggerInputFeedback,
    ]
  );

  const giveUpBlitz = useCallback(() => {
    if (settings.mode !== 'type_blitz') return;
    if (blitzRevealed) {
      onFinish(buildSummary(resultsMap));
      return;
    }

    const nextResults: Record<string, EntityResult> = { ...resultsMap };
    for (const entity of quiz.entities) {
      if (!nextResults[entity.id]) {
        nextResults[entity.id] = {
          entityId: entity.id,
          status: 'wrong',
          attempts: 0,
          score: 0,
        };
      }
    }
    setResultsMap(nextResults);
    setBlitzRevealed(true);
  }, [settings.mode, blitzRevealed, quiz.entities, resultsMap, onFinish, buildSummary]);

  const finishFromBlitzReview = useCallback(() => {
    onFinish(buildSummary(resultsMap));
  }, [onFinish, buildSummary, resultsMap]);

  // Mode 4: Draw the flag
  const recordDrawResult = useCallback(
    (similarityPercent: number) => {
      if (settings.mode !== 'draw_flag' || !currentEntity) return;
      const clamped = Math.max(0, Math.min(100, Math.round(similarityPercent)));
      const status = getDrawFlagStatus(clamped);
      setResultsMap((prev) => ({
        ...prev,
        [currentEntity.id]: {
          entityId: currentEntity.id,
          status,
          attempts: 1,
          score: clamped / 100,
        },
      }));
    },
    [settings.mode, currentEntity]
  );

  const advanceDrawFlag = useCallback(() => {
    if (settings.mode !== 'draw_flag') return;
    advanceQueue(resultsMap);
  }, [settings.mode, advanceQueue, resultsMap]);

  const restartGame = useCallback(() => {
    setQueue(shuffleArray(quiz.entities));
    setCurrentIndex(0);
    setAttempts(0);
    setWaitingForRevealClick(false);
    setResultsMap({});
    setFlashErrorId(null);
    setWrongTooltip(null);
    setHintRevealed(false);
    setSkippedBanner(null);
    setInputFeedback('none');
    setBlitzRevealed(false);
  }, [quiz.entities]);

  const currentHint = useMemo(() => {
    if (!hintRevealed || !currentEntity) return null;
    const loc = getEntity(currentEntity.id);
    const answer =
      settings.questionType === 'capital' ? loc.capital ?? loc.name : loc.name;
    return {
      letter: answer.charAt(0).toUpperCase(),
      length: answer.replace(/\s+/g, '').length,
    };
  }, [hintRevealed, currentEntity, getEntity, settings.questionType]);

  return {
    currentEntity,
    answeredCount,
    totalCount,
    isLastQuestion,
    liveAccuracy,
    attemptsLeft: Math.max(0, MAX_CLICK_ATTEMPTS - attempts),
    waitingForRevealClick,
    entityStatuses,
    flashErrorId,
    wrongTooltip,
    currentHint,
    skippedBanner,
    inputFeedback,
    blitzRevealed,
    handleMapClick,
    submitTargetedAnswer,
    revealHint,
    skipTargeted,
    checkBlitzAnswer,
    giveUpBlitz,
    finishFromBlitzReview,
    recordDrawResult,
    advanceDrawFlag,
    restartGame,
  };
}
