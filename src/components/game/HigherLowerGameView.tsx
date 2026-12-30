import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Flame,
  LogOut,
  Timer as TimerIcon,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../../context/I18nContext';
import { useAuth } from '../../context/AuthContext';
import { getQuizMetaById, getQuizTitle } from '../../data/tests/catalog';
import { trackEvent } from '../../utils/analytics';
import { recordQuizCompletion } from '../../utils/recommendations';
import { formatDuration } from '../../utils/textMatch';
import {
  getCachedTriviaLocale,
  loadTriviaLocale,
  type TriviaLocaleMap,
} from '../../utils/triviaI18n';
import { useTimer } from '../../hooks/useTimer';
import type { GameSummary } from '../../hooks/useGameEngine';
import type {
  EntityResult,
  GameSettings,
  HigherLowerItem,
  QuizConfig,
} from '../../types/quiz';
import { Button, Card, ConfirmExitModal, FloatingHud } from '../ui';

const BEST_STREAK_PREFIX = 'anomy_hl_best_';

function shuffleItems(items: HigherLowerItem[]): HigherLowerItem[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getStoredBestStreak(quizId: string): number {
  try {
    return Number(localStorage.getItem(`${BEST_STREAK_PREFIX}${quizId}`) || '0') || 0;
  } catch {
    return 0;
  }
}

function saveBestStreak(quizId: string, streak: number): void {
  try {
    localStorage.setItem(`${BEST_STREAK_PREFIX}${quizId}`, String(streak));
  } catch {
    // Ignore
  }
}

interface HigherLowerGameViewProps {
  quiz: QuizConfig;
  settings: GameSettings;
}

export const HigherLowerGameView: React.FC<HigherLowerGameViewProps> = ({
  quiz,
  settings,
}) => {
  const { lang, t, toPath } = useTranslation();
  const { syncBestScoreToCloud } = useAuth();
  const navigate = useNavigate();

  const quizMeta = getQuizMetaById(quiz.id);
  const quizTitle = quizMeta ? getQuizTitle(quizMeta, lang, t) : t(`tests.${quiz.id}.title`);

  const deck = useMemo(
    () => shuffleItems(quiz.higherLowerItems ?? []),
    [quiz]
  );

  const [roundIndex, setRoundIndex] = useState(0); // compares deck[roundIndex] vs deck[roundIndex + 1]
  const [choice, setChoice] = useState<'higher' | 'lower' | null>(null);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(() => getStoredBestStreak(quiz.id));
  const [results, setResults] = useState<EntityResult[]>([]);
  const [exitModalOpen, setExitModalOpen] = useState(false);

  const [localeState, setLocaleState] = useState<{
    lang: string;
    map: TriviaLocaleMap | null;
  }>(() => ({
    lang,
    map: quiz.higherLowerItems?.[0]?.locales[lang]
      ? null
      : getCachedTriviaLocale(quiz.id, lang),
  }));

  const hasInlineLocale = Boolean(quiz.higherLowerItems?.[0]?.locales[lang]);
  const isLocaleReady = hasInlineLocale || localeState.lang === lang;

  useEffect(() => {
    if (hasInlineLocale) return;
    const cached = getCachedTriviaLocale(quiz.id, lang);
    if (cached) {
      setLocaleState({ lang, map: cached });
      return;
    }
    let active = true;
    loadTriviaLocale(quiz.id, lang).then((loaded) => {
      if (active) setLocaleState({ lang, map: loaded });
    });
    return () => {
      active = false;
    };
  }, [quiz.id, lang, hasInlineLocale]);

  const timer = useTimer(settings.timerEnabled);
  const elapsedRef = useRef(0);
  elapsedRef.current = timer.elapsedSeconds;

  useEffect(() => {
    if (settings.timerEnabled) timer.start();
    return () => timer.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.timerEnabled]);

  const totalRounds = Math.max(1, deck.length - 1);
  const itemA = deck[roundIndex];
  const itemB = deck[roundIndex + 1];
  const revealed = choice !== null;

  const resolveItemText = (item: HigherLowerItem | undefined) => {
    if (!item) return { name: '', subtitle: '', unit: '' };
    const loaded = localeState.lang === lang ? localeState.map?.[item.id] : undefined;
    if (loaded) {
      return {
        name: loaded.question,
        subtitle: loaded.options?.[0] ?? '',
        unit: loaded.explanation,
      };
    }
    return item.locales[lang] ?? item.locales.en;
  };

  const textA = resolveItemText(itemA);
  const textB = resolveItemText(itemB);

  const isCorrect =
    revealed && itemA && itemB
      ? choice === 'higher'
        ? itemB.value >= itemA.value
        : itemB.value <= itemA.value
      : false;

  const handleChoose = useCallback(
    (dir: 'higher' | 'lower') => {
      if (!itemA || !itemB || choice !== null) return;
      setChoice(dir);
      const ok =
        dir === 'higher' ? itemB.value >= itemA.value : itemB.value <= itemA.value;

      if (ok) {
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        if (nextStreak > bestStreak) {
          setBestStreak(nextStreak);
          saveBestStreak(quiz.id, nextStreak);
        }
      } else {
        setStreak(0);
      }

      setResults((prev) => [
        ...prev,
        {
          entityId: itemB.id,
          status: ok ? 'correct' : 'wrong',
          attempts: 1,
          score: ok ? 1 : 0,
        },
      ]);
    },
    [itemA, itemB, choice, streak, bestStreak, quiz.id]
  );

  const handleNext = useCallback(() => {
    if (!revealed) return;
    if (roundIndex + 1 < totalRounds) {
      setChoice(null);
      setRoundIndex((prev) => prev + 1);
      return;
    }

    timer.stop();
    const finalCorrect = results.filter((r) => r.status === 'correct').length;
    const accuracyPercent =
      totalRounds > 0 ? Math.round((finalCorrect / totalRounds) * 100) : 0;

    const summary: GameSummary = {
      results,
      totalCount: totalRounds,
      correctFirstTry: finalCorrect,
      correctRetry2: 0,
      correctRetry3: 0,
      wrongCount: results.length - finalCorrect,
      accuracyPercent,
      elapsedSeconds: elapsedRef.current,
    };

    recordQuizCompletion(quiz.id, accuracyPercent);
    void syncBestScoreToCloud(quiz.id, accuracyPercent);
    trackEvent('quiz_completed', {
      quizId: quiz.id,
      mode: settings.mode,
      accuracyPercent,
      elapsedSeconds: summary.elapsedSeconds,
    });

    navigate(toPath(`/quizzes/${quiz.id}/results`), {
      replace: true,
      state: { summary, settings },
    });
  }, [
    revealed,
    roundIndex,
    totalRounds,
    timer,
    results,
    quiz.id,
    settings,
    syncBestScoreToCloud,
    navigate,
    toPath,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (exitModalOpen || !isLocaleReady) return;
      if (!revealed) {
        if (e.key === 'ArrowUp' || e.key === '1') {
          e.preventDefault();
          handleChoose('higher');
        } else if (e.key === 'ArrowDown' || e.key === '2') {
          e.preventDefault();
          handleChoose('lower');
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exitModalOpen, isLocaleReady, revealed, handleChoose, handleNext]);

  if (!isLocaleReady) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="w-7 h-7 rounded-full border-2 border-border-strong border-t-accent animate-spin" />
      </div>
    );
  }

  if (!itemA || !itemB) return null;

  const progressPercent = Math.round((results.length / totalRounds) * 100);
  const isLast = roundIndex + 1 >= totalRounds;

  return (
    <div className="min-h-screen flex flex-col bg-bg relative">
      <div className="fixed top-0 left-0 right-0 h-1 bg-border/40 z-30 pointer-events-none">
        <div
          className="h-full bg-accent transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="max-w-4xl w-full mx-auto px-4 pt-5 pb-2 flex flex-wrap items-center justify-between gap-3">
        <FloatingHud className="flex items-center gap-3 px-3.5 py-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
            {quizTitle}
          </span>
          <span className="text-border-strong">·</span>
          <span className="text-xs font-semibold text-accent tabular-nums">
            {t('game.trivia.questionCounter', {
              current: roundIndex + 1,
              total: totalRounds,
            })}
          </span>
        </FloatingHud>

        <FloatingHud className="flex items-center gap-3 px-3.5 py-2">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent tabular-nums">
            <Flame className="w-3.5 h-3.5" />
            {t('game.higherLower.streak', { count: streak })}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-text-secondary tabular-nums">
            <Trophy className="w-3.5 h-3.5 text-warning-text" />
            {t('game.higherLower.best', { count: bestStreak })}
          </span>
          {settings.timerEnabled && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-text-secondary tabular-nums">
              <TimerIcon className="w-3.5 h-3.5 text-accent" />
              {formatDuration(timer.elapsedSeconds)}
            </span>
          )}
          <button
            type="button"
            onClick={() => setExitModalOpen(true)}
            aria-label={t('game.exit')}
            className="p-1.5 rounded-md text-text-muted hover:text-danger-text hover:bg-danger-soft transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </FloatingHud>
      </div>

      <main className="flex-1 flex items-center justify-center px-4 py-6 sm:py-10">
        <div key={`${itemA.id}-${itemB.id}`} className="w-full max-w-3xl space-y-5 animate-page-enter">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Card A: Known value */}
            <Card padding="lg" className="flex flex-col justify-between space-y-4 text-center">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                  {t('game.higherLower.knownLabel')}
                </span>
                <h2 className="text-xl font-bold text-text-primary">{textA.name}</h2>
                <p className="text-xs text-text-secondary">{textA.subtitle}</p>
              </div>
              <div className="py-4 rounded-xl bg-surface-muted/70 border border-border">
                <span className="block text-3xl sm:text-4xl font-extrabold text-accent tabular-nums">
                  {itemA.displayValue}
                </span>
                <span className="block text-xs text-text-muted mt-1">{textA.unit}</span>
              </div>
            </Card>

            {/* Card B: Guess Higher or Lower */}
            <Card padding="lg" className="flex flex-col justify-between space-y-4 text-center">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                  {t('game.higherLower.compareLabel')}
                </span>
                <h2 className="text-xl font-bold text-text-primary">{textB.name}</h2>
                <p className="text-xs text-text-secondary">{textB.subtitle}</p>
              </div>

              {revealed ? (
                <div
                  className={`py-4 rounded-xl border animate-hint-pop ${
                    isCorrect
                      ? 'bg-success-soft/70 border-success text-success-text'
                      : 'bg-danger-soft/70 border-danger text-danger-text'
                  }`}
                >
                  <div className="flex items-center justify-center gap-1.5 mb-1">
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <XCircle className="w-4 h-4" />
                    )}
                    <span className="text-xs font-bold uppercase tracking-wider">
                      {isCorrect ? t('game.trivia.correctLabel') : t('game.trivia.incorrectLabel')}
                    </span>
                  </div>
                  <span className="block text-3xl sm:text-4xl font-extrabold tabular-nums">
                    {itemB.displayValue}
                  </span>
                  <span className="block text-xs opacity-80 mt-1">{textB.unit}</span>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <Button
                    type="button"
                    variant="primary"
                    size="lg"
                    onClick={() => handleChoose('higher')}
                  >
                    <ArrowUp className="w-4 h-4" />
                    <span>{t('game.higherLower.higher')}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    onClick={() => handleChoose('lower')}
                  >
                    <ArrowDown className="w-4 h-4" />
                    <span>{t('game.higherLower.lower')}</span>
                  </Button>
                </div>
              )}
            </Card>
          </div>

          {revealed && (
            <div className="flex justify-end animate-hint-pop">
              <Button variant="primary" size="lg" onClick={handleNext}>
                <span>
                  {isLast ? t('game.trivia.finishQuiz') : t('game.trivia.nextQuestion')}
                </span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Button>
            </div>
          )}
        </div>
      </main>

      <ConfirmExitModal
        open={exitModalOpen}
        onCancel={() => setExitModalOpen(false)}
        onConfirm={() => {
          setExitModalOpen(false);
          navigate(toPath(`/quizzes/${quiz.id}`));
        }}
      />
    </div>
  );
};
