import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  LogOut,
  Timer as TimerIcon,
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
  resolveTriviaQuestionText,
  type TriviaLocaleMap,
} from '../../utils/triviaI18n';
import { useTimer } from '../../hooks/useTimer';
import type { GameSummary } from '../../hooks/useGameEngine';
import type {
  EntityResult,
  GameSettings,
  QuizConfig,
  TriviaQuestion,
} from '../../types/quiz';
import { Button, Card, ConfirmExitModal, FloatingHud } from '../ui';

const QuizVisualGraphic = lazy(() =>
  import('./QuizVisualGraphic').then((m) => ({ default: m.QuizVisualGraphic }))
);
const AudioPromptBox = lazy(() =>
  import('./AudioPromptBox').then((m) => ({ default: m.AudioPromptBox }))
);

function shuffleQuestions(items: TriviaQuestion[]): TriviaQuestion[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface TriviaGameViewProps {
  quiz: QuizConfig;
  settings: GameSettings;
}

export const TriviaGameView: React.FC<TriviaGameViewProps> = ({ quiz, settings }) => {
  const { lang, t, toPath } = useTranslation();
  const { syncBestScoreToCloud } = useAuth();
  const navigate = useNavigate();

  const quizMeta = getQuizMetaById(quiz.id);
  const quizTitle = quizMeta ? getQuizTitle(quizMeta, lang, t) : t(`tests.${quiz.id}.title`);

  const questions = useMemo(
    () => shuffleQuestions(quiz.triviaQuestions ?? []),
    [quiz]
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [results, setResults] = useState<EntityResult[]>([]);
  const [exitModalOpen, setExitModalOpen] = useState(false);

  const [localeState, setLocaleState] = useState<{
    lang: string;
    map: TriviaLocaleMap | null;
  }>(() => ({
    lang,
    map: quiz.triviaQuestions?.[0]?.locales[lang]
      ? null
      : getCachedTriviaLocale(quiz.id, lang),
  }));

  const hasInlineLocale = Boolean(quiz.triviaQuestions?.[0]?.locales[lang]);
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
      if (active) {
        setLocaleState({ lang, map: loaded });
      }
    });
    return () => {
      active = false;
    };
  }, [quiz.id, lang, hasInlineLocale]);

  const timer = useTimer(settings.timerEnabled);
  const elapsedRef = useRef(0);
  elapsedRef.current = timer.elapsedSeconds;

  useEffect(() => {
    if (settings.timerEnabled) {
      timer.start();
    }
    return () => timer.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.timerEnabled]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  const currentQuestion = questions[currentIndex];
  const totalCount = questions.length;
  const answered = selectedIndex !== null;

  const localized = currentQuestion
    ? resolveTriviaQuestionText(
        currentQuestion,
        lang,
        localeState.lang === lang ? localeState.map : null
      )
    : undefined;

  const correctCount = results.filter((r) => r.status === 'correct').length;
  const liveAccuracy =
    results.length > 0 ? Math.round((correctCount / results.length) * 100) : 100;
  const progressPercent =
    totalCount > 0 ? Math.round((results.length / totalCount) * 100) : 0;

  const handleSelectOption = useCallback(
    (optionIdx: number) => {
      if (!currentQuestion || selectedIndex !== null) return;
      setSelectedIndex(optionIdx);
      const isCorrect = optionIdx === currentQuestion.correctIndex;
      setResults((prev) => [
        ...prev,
        {
          entityId: currentQuestion.id,
          status: isCorrect ? 'correct' : 'wrong',
          attempts: 1,
          score: isCorrect ? 1 : 0,
        },
      ]);
    },
    [currentQuestion, selectedIndex]
  );

  const handleNext = useCallback(() => {
    if (!answered) return;
    if (currentIndex + 1 < totalCount) {
      setSelectedIndex(null);
      setCurrentIndex((prev) => prev + 1);
      return;
    }

    timer.stop();
    const finalCorrect = results.filter((r) => r.status === 'correct').length;
    const finalWrong = results.length - finalCorrect;
    const accuracyPercent =
      totalCount > 0 ? Math.round((finalCorrect / totalCount) * 100) : 0;

    const summary: GameSummary = {
      results,
      totalCount,
      correctFirstTry: finalCorrect,
      correctRetry2: 0,
      correctRetry3: 0,
      wrongCount: finalWrong,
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
    answered,
    currentIndex,
    totalCount,
    timer,
    results,
    quiz.id,
    settings,
    syncBestScoreToCloud,
    navigate,
    toPath,
  ]);

  // Keyboard shortcuts: 1-4 to pick option, Enter to advance
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (exitModalOpen) return;
      if (!answered && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (localized && idx < localized.options.length) {
          e.preventDefault();
          handleSelectOption(idx);
        }
      } else if (answered && e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exitModalOpen, answered, localized, handleSelectOption, handleNext]);

  if (!isLocaleReady) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="w-7 h-7 rounded-full border-2 border-border-strong border-t-accent animate-spin" />
      </div>
    );
  }

  if (!currentQuestion || !localized) {
    return null;
  }

  const isLast = currentIndex + 1 >= totalCount;
  const isCorrectChoice = selectedIndex === currentQuestion.correctIndex;

  return (
    <div className="min-h-screen flex flex-col bg-bg relative">
      {/* Top progress bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-border/40 z-30 pointer-events-none">
        <div
          className="h-full bg-accent transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Top HUD */}
      <div className="max-w-3xl w-full mx-auto px-4 pt-5 pb-2 flex items-center justify-between gap-3">
        <FloatingHud className="flex items-center gap-3 px-3.5 py-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
            {quizTitle}
          </span>
          <span className="text-border-strong">·</span>
          <span className="text-xs font-semibold text-accent tabular-nums">
            {t('game.trivia.questionCounter', {
              current: currentIndex + 1,
              total: totalCount,
            })}
          </span>
        </FloatingHud>

        <FloatingHud className="flex items-center gap-3 px-3.5 py-2">
          {settings.timerEnabled && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary tabular-nums">
              <TimerIcon className="w-3.5 h-3.5 text-accent" />
              {formatDuration(timer.elapsedSeconds)}
            </span>
          )}
          <span className="text-xs font-semibold text-text-primary tabular-nums">
            {liveAccuracy}%
          </span>
          <button
            type="button"
            onClick={() => setExitModalOpen(true)}
            aria-label={t('game.exit')}
            title={t('game.exit')}
            className="p-1.5 rounded-md text-text-muted hover:text-danger-text hover:bg-danger-soft transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </FloatingHud>
      </div>

      {/* Question Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-6 sm:py-10">
        <div key={currentQuestion.id} className="w-full max-w-2xl space-y-5 animate-page-enter">
          <Card padding="lg" className="space-y-6">
            <h1 className="text-lg sm:text-2xl font-bold text-text-primary leading-snug text-start">
              {localized.question}
            </h1>

            {currentQuestion.visualKey && (
              <Suspense
                fallback={
                  <div className="h-36 rounded-xl bg-surface-muted/40 animate-pulse" />
                }
              >
                <QuizVisualGraphic visualKey={currentQuestion.visualKey} />
              </Suspense>
            )}

            {currentQuestion.audioSpec && (
              <Suspense
                fallback={
                  <div className="h-20 rounded-xl bg-surface-muted/40 animate-pulse" />
                }
              >
                <AudioPromptBox spec={currentQuestion.audioSpec} />
              </Suspense>
            )}

            <div className="space-y-3">
              {localized.options.map((optionText, idx) => {
                const isSelected = selectedIndex === idx;
                const isCorrectOption = idx === currentQuestion.correctIndex;

                let stateClasses =
                  'bg-surface border-border-strong hover:border-accent hover:bg-accent-soft-bg/50 text-text-primary cursor-pointer';
                if (answered) {
                  if (isCorrectOption) {
                    stateClasses =
                      'bg-success-soft border-success text-success-text font-semibold';
                  } else if (isSelected) {
                    stateClasses =
                      'bg-danger-soft border-danger text-danger-text';
                  } else {
                    stateClasses =
                      'bg-surface-muted/40 border-border text-text-muted opacity-70';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={answered}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl border text-start transition-all duration-150 ${stateClasses}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 border ${
                          answered && isCorrectOption
                            ? 'bg-success/15 border-success/40 text-success-text'
                            : answered && isSelected
                            ? 'bg-danger/15 border-danger/40 text-danger-text'
                            : 'bg-surface-muted border-border text-text-secondary'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-sm sm:text-base leading-snug break-words">
                        {optionText}
                      </span>
                    </div>

                    {answered && isCorrectOption && (
                      <CheckCircle2 className="w-5 h-5 text-success-text shrink-0" />
                    )}
                    {answered && isSelected && !isCorrectOption && (
                      <XCircle className="w-5 h-5 text-danger-text shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {answered && (
              <div
                className={`p-4 rounded-xl border space-y-1.5 animate-hint-pop text-start ${
                  isCorrectChoice
                    ? 'bg-success-soft/60 border-success/35'
                    : 'bg-accent-soft-bg border-accent-border'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                  <Lightbulb className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span className={isCorrectChoice ? 'text-success-text' : 'text-accent'}>
                    {isCorrectChoice
                      ? t('game.trivia.correctLabel')
                      : t('game.trivia.incorrectLabel')}{' '}
                    · {t('game.trivia.explanationLabel')}
                  </span>
                </div>
                <p className="text-sm text-text-primary leading-relaxed">
                  {localized.explanation}
                </p>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-xs text-text-muted hidden sm:inline">
                {t('game.trivia.keyboardHint')}
              </span>

              {answered && (
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleNext}
                  className="ms-auto"
                >
                  <span>
                    {isLast ? t('game.trivia.finishQuiz') : t('game.trivia.nextQuestion')}
                  </span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </Button>
              )}
            </div>
          </Card>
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
