import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Flag,
  HelpCircle,
  Lightbulb,
  LogOut,
  Minus,
  Plus,
  RotateCcw,
  SkipForward,
  Timer as TimerIcon,
} from 'lucide-react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from '../context/I18nContext';
import { useAuth } from '../context/AuthContext';
import { useSeo } from '../hooks/useSeo';
import {
  getQuizMetaById,
  getQuizTitle,
  loadQuizById,
  resolveQuizEntity,
} from '../data/tests/catalog';
import { trackEvent } from '../utils/analytics';
import { recordQuizCompletion } from '../utils/recommendations';
import type { GameMode, GameSettings, QuestionType, QuizConfig } from '../types/quiz';
import { MapCanvas, type MapCanvasHandle } from '../components/map/MapCanvas';

const FlagDrawer = lazy(() =>
  import('../components/game/FlagDrawer').then((m) => ({ default: m.FlagDrawer }))
);
const TriviaGameView = lazy(() =>
  import('../components/game/TriviaGameView').then((m) => ({
    default: m.TriviaGameView,
  }))
);
const TrueFalseGameView = lazy(() =>
  import('../components/game/TrueFalseGameView').then((m) => ({
    default: m.TrueFalseGameView,
  }))
);
const HigherLowerGameView = lazy(() =>
  import('../components/game/HigherLowerGameView').then((m) => ({
    default: m.HigherLowerGameView,
  }))
);
import { Button, ConfirmExitModal, FlagBadge, FloatingHud } from '../components/ui';
import { useGameEngine, type GameSummary } from '../hooks/useGameEngine';
import { useTimer } from '../hooks/useTimer';

function parseSettings(quiz: QuizConfig, searchParams: URLSearchParams): GameSettings {
  const rawMode = searchParams.get('mode') as GameMode | null;
  const mode: GameMode =
    rawMode && quiz.availableModes.includes(rawMode)
      ? rawMode
      : quiz.availableModes[0] ?? 'click';

  const rawType = searchParams.get('type') as QuestionType | null;
  let questionType: QuestionType =
    rawType && quiz.availableQuestionTypes.includes(rawType)
      ? rawType
      : quiz.availableQuestionTypes[0] ?? 'name';

  if ((mode === 'type_targeted' || mode === 'type_blitz') && questionType === 'flag') {
    questionType = 'name';
  }

  const timerEnabled = searchParams.get('timer') !== '0';

  return { mode, questionType, timerEnabled };
}

interface ActiveGameViewProps {
  quiz: QuizConfig;
  settings: GameSettings;
}

const ActiveGameView: React.FC<ActiveGameViewProps> = ({ quiz, settings }) => {
  const { lang, t, getEntity: getGlobalEntity, toPath } = useTranslation();
  const { syncBestScoreToCloud } = useAuth();
  const navigate = useNavigate();

  const getEntity = useCallback(
    (id: string) => resolveQuizEntity(quiz, id, lang, getGlobalEntity),
    [quiz, lang, getGlobalEntity]
  );

  const quizMeta = getQuizMetaById(quiz.id);
  const quizTitle = quizMeta ? getQuizTitle(quizMeta, lang, t) : t(`tests.${quiz.id}.title`);
  const mapRef = useRef<MapCanvasHandle | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [exitModalOpen, setExitModalOpen] = useState(false);

  // Protect against accidental browser reload/tab close during an active solo game
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  const timer = useTimer(settings.timerEnabled);
  const elapsedRef = useRef(0);
  elapsedRef.current = timer.elapsedSeconds;

  const getElapsedSeconds = useCallback(() => elapsedRef.current, []);

  const handleEngineFinish = useCallback(
    (summary: GameSummary) => {
      timer.stop();
      recordQuizCompletion(quiz.id, summary.accuracyPercent);
      void syncBestScoreToCloud(quiz.id, summary.accuracyPercent);
      trackEvent('quiz_completed', {
        quizId: quiz.id,
        mode: settings.mode,
        accuracyPercent: summary.accuracyPercent,
        elapsedSeconds: summary.elapsedSeconds,
      });
      navigate(toPath(`/quizzes/${quiz.id}/results`), {
        replace: true,
        state: { summary, settings },
      });
    },
    [timer, navigate, toPath, quiz.id, settings, syncBestScoreToCloud]
  );

  const engine = useGameEngine({
    quiz,
    settings,
    getEntity,
    onFinish: handleEngineFinish,
    getElapsedSeconds,
  });

  useEffect(() => {
    if (settings.timerEnabled) {
      timer.start();
    }
    return () => timer.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.timerEnabled]);

  useEffect(() => {
    if (engine.blitzRevealed) {
      timer.stop();
    }
  }, [engine.blitzRevealed, timer]);

  useEffect(() => {
    if (
      (settings.mode === 'type_targeted' || settings.mode === 'type_blitz') &&
      !engine.blitzRevealed
    ) {
      inputRef.current?.focus();
    }
  }, [settings.mode, engine.currentEntity?.id, engine.blitzRevealed]);

  if (!quiz.mapSource) return null;

  const currentLoc = engine.currentEntity ? getEntity(engine.currentEntity.id) : null;
  const progressPercent =
    engine.totalCount > 0 ? Math.round((engine.answeredCount / engine.totalCount) * 100) : 0;

  const handleTypingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (settings.mode === 'type_blitz') {
      const matched = engine.checkBlitzAnswer(val, false);
      if (matched) {
        setInputValue('');
        return;
      }
    }
    setInputValue(val);
  };

  const handleTypingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    if (settings.mode === 'type_targeted') {
      const matched = engine.submitTargetedAnswer(inputValue);
      if (matched) {
        setInputValue('');
      }
    } else if (settings.mode === 'type_blitz') {
      const matched = engine.checkBlitzAnswer(inputValue, true);
      if (matched) {
        setInputValue('');
      }
    }
  };

  const inputPlaceholder =
    settings.questionType === 'capital'
      ? t('game.inputPlaceholderCapital')
      : t('game.inputPlaceholderName');

  const hasMicrostates = quiz.entities.some((e) => Array.isArray(e.markerCoords));

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[var(--map-water)]">
      {/* Subtle top progress bar in Anomy Amber */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-border/40 z-30 pointer-events-none">
        <div
          className="h-full bg-accent transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Fullscreen interactive SVG Map */}
      <MapCanvas
        ref={mapRef}
        mapSource={quiz.mapSource}
        entities={quiz.entities}
        entityStatuses={engine.entityStatuses}
        flashErrorId={engine.flashErrorId}
        interactive={settings.mode === 'click'}
        onEntityClick={engine.handleMapClick}
      />

      {/* TOP HUD BAR */}
      <div className="pointer-events-none absolute top-3.5 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 z-20 flex flex-wrap items-start justify-between gap-3">
        {/* Left: Current Question / Prompt */}
        <FloatingHud className="pointer-events-auto max-w-md">
          {settings.mode === 'click' && engine.currentEntity && currentLoc && (
            <div
              key={engine.currentEntity.id}
              className="flex items-center gap-3.5 animate-question-enter"
            >
              {settings.questionType === 'flag' ? (
                <div className="flex items-center gap-3.5">
                  <FlagBadge
                    flagCode={engine.currentEntity.flagCode}
                    flagUrl={engine.currentEntity.flagUrl}
                    alt={t('game.findFlagOnMap')}
                    size="xl"
                  />
                  <div>
                    <p className="text-xs font-medium text-text-muted">
                      {t('game.findFlagOnMap')}
                    </p>
                    {engine.waitingForRevealClick ? (
                      <p className="mt-1 text-xs font-semibold text-danger-text">
                        {t('game.clickHighlighted')}
                      </p>
                    ) : (
                      <div className="mt-2 flex items-center gap-1.5">
                        {[0, 1, 2].map((idx) => (
                          <span
                            key={idx}
                            className={`w-2 h-2 rounded-full transition-colors ${
                              idx < engine.attemptsLeft
                                ? 'bg-accent'
                                : 'bg-border-strong'
                            }`}
                          />
                        ))}
                        <span className="text-xs text-text-muted ml-1">
                          {t('game.attemptsLeft', { count: engine.attemptsLeft })}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-xs font-medium text-text-muted">
                    {settings.questionType === 'capital'
                      ? t('game.findCapitalOnMap')
                      : t('game.findOnMap')}
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-text-primary tracking-tight mt-0.5">
                    {settings.questionType === 'capital'
                      ? currentLoc.capital
                      : currentLoc.name}
                  </p>
                  {engine.waitingForRevealClick ? (
                    <p className="mt-1 text-xs font-semibold text-danger-text">
                      {t('game.clickHighlighted')}
                    </p>
                  ) : (
                    <div className="mt-1.5 flex items-center gap-1.5">
                      {[0, 1, 2].map((idx) => (
                        <span
                          key={idx}
                          className={`w-2 h-2 rounded-full transition-colors ${
                            idx < engine.attemptsLeft
                              ? 'bg-accent'
                              : 'bg-border-strong'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {settings.mode === 'type_targeted' && (
            <div>
              <p className="text-xs font-medium text-text-muted">
                {quizTitle}
              </p>
              <p className="text-sm sm:text-base font-semibold text-text-primary mt-0.5">
                {settings.questionType === 'capital'
                  ? t('game.typeCapitalPrompt')
                  : t('game.typeNamePrompt')}
              </p>
            </div>
          )}

          {settings.mode === 'type_blitz' && (
            <div>
              <p className="text-xs font-medium text-text-muted">
                {quizTitle}
              </p>
              <p className="text-sm sm:text-base font-semibold text-text-primary mt-0.5">
                {settings.questionType === 'capital'
                  ? t('game.blitzCapitalPrompt')
                  : t('game.blitzNamePrompt')}
              </p>
            </div>
          )}

          {settings.mode === 'draw_flag' && currentLoc && (
            <div key={engine.currentEntity?.id} className="animate-question-enter">
              <p className="text-xs font-medium text-text-muted">
                {t('game.drawFlagPrompt')}
              </p>
              <p className="text-lg sm:text-xl font-bold text-text-primary tracking-tight mt-0.5">
                {currentLoc.name}
              </p>
            </div>
          )}
        </FloatingHud>

        {/* Right: Stats + Controls */}
        <FloatingHud
          padding="sm"
          className="pointer-events-auto flex items-center gap-3 sm:gap-4 flex-wrap"
        >
          <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm">
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-text-muted font-medium">
                {t('game.progress')}
              </span>
              <span className="font-bold text-text-primary tabular-nums">
                {engine.answeredCount} / {engine.totalCount}
              </span>
            </div>

            <div className="h-6 w-px bg-border" />

            <div>
              <span className="block text-[10px] uppercase tracking-wider text-text-muted font-medium">
                {t('game.accuracy')}
              </span>
              <span className="font-bold text-text-primary tabular-nums">
                {engine.liveAccuracy}%
              </span>
            </div>

            {settings.timerEnabled && (
              <>
                <div className="h-6 w-px bg-border" />
                <div className="flex items-center gap-1.5 font-semibold text-text-primary tabular-nums">
                  <TimerIcon className="w-3.5 h-3.5 text-text-muted" />
                  <span>{timer.formattedTime}</span>
                </div>
              </>
            )}
          </div>

          <div className="h-6 w-px bg-border hidden sm:block" />

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => mapRef.current?.zoomIn()}
              aria-label="Zoom in"
              className="px-2"
            >
              <Plus className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => mapRef.current?.zoomOut()}
              aria-label="Zoom out"
              className="px-2"
            >
              <Minus className="w-4 h-4" />
            </Button>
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
          </div>
        </FloatingHud>
      </div>

      {/* Wrong-click floating tooltip (Click mode) — high-contrast surface in both Light & Dark themes */}
      {engine.wrongTooltip && (
        <div
          key={`${engine.wrongTooltip.entityId}-${engine.wrongTooltip.clientX}`}
          className="pointer-events-none fixed z-30 -mt-3 px-3.5 py-1.5 rounded-md bg-surface-elevated backdrop-blur-md text-text-primary border border-border-strong text-xs font-semibold shadow-lg whitespace-nowrap animate-tooltip-in"
          style={{
            left: engine.wrongTooltip.clientX,
            top: engine.wrongTooltip.clientY,
          }}
        >
          {t('game.wrongClickTooltip', {
            name: getEntity(engine.wrongTooltip.entityId).name,
          })}
        </div>
      )}

      {/* Skipped answer toast (Type targeted mode) */}
      {engine.skippedBanner && (
        <div className="pointer-events-none fixed top-24 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-pill bg-surface-elevated backdrop-blur-md text-text-primary border border-border-strong text-xs sm:text-sm font-semibold shadow-lg animate-hint-pop">
          {t('game.skippedAnswer', { answer: engine.skippedBanner })}
        </div>
      )}

      {/* BOTTOM INPUT HUD (for type_targeted and type_blitz) */}
      {(settings.mode === 'type_targeted' || settings.mode === 'type_blitz') && (
        <div className="pointer-events-none absolute bottom-4 left-3 right-3 sm:bottom-6 z-20 flex flex-col items-center gap-2.5">
          {/* Prominent animated Hint badge in type_targeted mode */}
          {settings.mode === 'type_targeted' && engine.currentHint && (
            <div className="pointer-events-auto animate-hint-pop inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-surface-elevated backdrop-blur-md border-2 border-accent shadow-lg">
              <span className="w-7 h-7 rounded-full bg-accent text-text-inverse flex items-center justify-center shrink-0">
                <Lightbulb className="w-4 h-4" />
              </span>
              <span className="text-sm sm:text-base font-bold text-text-primary tracking-tight">
                {t('game.hintText', {
                  letter: engine.currentHint.letter,
                  length: engine.currentHint.length,
                })}
              </span>
            </div>
          )}

          <FloatingHud
            padding="sm"
            className={`pointer-events-auto w-full max-w-lg ${
              engine.inputFeedback === 'error' ? 'animate-shake border-danger' : ''
            }`}
          >
            {settings.mode === 'type_blitz' && engine.blitzRevealed ? (
              <div className="flex items-center justify-between gap-3 px-1">
                <span className="text-sm font-medium text-text-secondary">
                  {engine.answeredCount} / {engine.totalCount}
                </span>
                <Button variant="primary" size="md" onClick={engine.finishFromBlitzReview}>
                  {t('results.title')} →
                </Button>
              </div>
            ) : (
              <form onSubmit={handleTypingSubmit} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    onChange={handleTypingChange}
                    placeholder={inputPlaceholder}
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    className="w-full px-3.5 py-2 text-sm sm:text-base bg-surface border border-border-strong rounded-md text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                  />
                  {engine.inputFeedback === 'duplicate' && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-warning-text bg-warning-soft px-2 py-0.5 rounded-pill">
                      {t('game.alreadyGuessed')}
                    </span>
                  )}
                </div>

                {settings.mode === 'type_targeted' && (
                  <>
                    <Button type="submit" variant="primary" size="md">
                      {t('game.submit')}
                    </Button>
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={engine.revealHint}
                      title={t('game.hint')}
                      aria-label={t('game.hint')}
                      className="px-2.5"
                    >
                      <HelpCircle className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="md"
                      onClick={() => {
                        setInputValue('');
                        engine.skipTargeted();
                      }}
                      title={t('game.skip')}
                      aria-label={t('game.skip')}
                      className="px-2.5"
                    >
                      <SkipForward className="w-4 h-4" />
                    </Button>
                  </>
                )}

                {settings.mode === 'type_blitz' && (
                  <Button
                    variant="danger"
                    size="md"
                    onClick={engine.giveUpBlitz}
                    title={t('game.giveUp')}
                  >
                    <Flag className="w-4 h-4" />
                    <span className="hidden sm:inline">{t('game.giveUp')}</span>
                  </Button>
                )}
              </form>
            )}
          </FloatingHud>
        </div>
      )}

      {/* BOTTOM FLAG DRAWER HUD (for draw_flag mode) */}
      {settings.mode === 'draw_flag' && engine.currentEntity && currentLoc && (
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 sm:bottom-5 z-20 flex justify-center">
          <Suspense fallback={null}>
            <FlagDrawer
              entity={engine.currentEntity}
              countryName={currentLoc.name}
              isLastQuestion={engine.isLastQuestion}
              onResultScored={engine.recordDrawResult}
              onNext={engine.advanceDrawFlag}
            />
          </Suspense>
        </div>
      )}

      {/* Subtle microstate legend in bottom-left on larger screens (hide in draw_flag to keep clean) */}
      {hasMicrostates && settings.mode !== 'draw_flag' && (
        <div className="pointer-events-none hidden md:flex items-center gap-2 absolute bottom-4 left-4 z-10 px-3 py-1.5 rounded-pill bg-surface-elevated/85 border border-border/70 text-xs text-text-muted">
          <span className="w-2.5 h-2.5 rounded-full border border-[var(--map-marker-stroke)] bg-[var(--map-marker-fill)]" />
          <span>{t('game.microstatesTip')}</span>
        </div>
      )}

      <ConfirmExitModal
        open={exitModalOpen}
        onCancel={() => setExitModalOpen(false)}
        onConfirm={() => {
          setExitModalOpen(false);
          timer.stop();
          navigate(toPath(`/quizzes/${quiz.id}`));
        }}
      />
    </div>
  );
};

export const GameScreen: React.FC = () => {
  const { testId } = useParams<{ testId: string }>();
  const [searchParams] = useSearchParams();
  const { lang, t, toPath, ensureEntitiesLoaded } = useTranslation();
  const meta = testId ? getQuizMetaById(testId) : undefined;
  const [quiz, setQuiz] = useState<QuizConfig | null>(null);

  useEffect(() => {
    ensureEntitiesLoaded();
  }, [ensureEntitiesLoaded]);

  useSeo({
    title: meta
      ? t('seo.playTitle', { quiz: getQuizTitle(meta, lang, t) })
      : t('seo.menuTitle'),
    description: meta
      ? t('seo.playDescription', { quiz: getQuizTitle(meta, lang, t) })
      : t('seo.menuDescription'),
    lang,
  });

  useEffect(() => {
    if (!testId || !meta) {
      setQuiz(null);
      return;
    }
    let active = true;
    loadQuizById(testId).then((loaded) => {
      if (active) setQuiz(loaded);
    });
    return () => {
      active = false;
    };
  }, [testId, meta]);

  const settings = useMemo(
    () => (quiz ? parseSettings(quiz, searchParams) : null),
    [quiz, searchParams]
  );

  if (!meta) {
    return <Navigate to={toPath('/quizzes')} replace />;
  }

  if (!quiz || !settings) {
    return (
      <div className="min-h-screen bg-[var(--map-water)] flex items-center justify-center">
        <div className="w-7 h-7 rounded-full border-2 border-border-strong border-t-accent animate-spin" />
      </div>
    );
  }

  const sessionKey = `${quiz.id}-${settings.mode}-${settings.questionType}-${settings.timerEnabled}`;

  if (settings.mode === 'true_false' && quiz.triviaQuestions?.length) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-bg flex items-center justify-center">
            <div className="w-7 h-7 rounded-full border-2 border-border-strong border-t-accent animate-spin" />
          </div>
        }
      >
        <TrueFalseGameView key={sessionKey} quiz={quiz} settings={settings} />
      </Suspense>
    );
  }

  if (settings.mode === 'higher_lower' && quiz.higherLowerItems?.length) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-bg flex items-center justify-center">
            <div className="w-7 h-7 rounded-full border-2 border-border-strong border-t-accent animate-spin" />
          </div>
        }
      >
        <HigherLowerGameView key={sessionKey} quiz={quiz} settings={settings} />
      </Suspense>
    );
  }

  if ((settings.mode === 'trivia' || settings.mode === 'audio') && quiz.triviaQuestions?.length) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-bg flex items-center justify-center">
            <div className="w-7 h-7 rounded-full border-2 border-border-strong border-t-accent animate-spin" />
          </div>
        }
      >
        <TriviaGameView key={sessionKey} quiz={quiz} settings={settings} />
      </Suspense>
    );
  }

  return <ActiveGameView key={sessionKey} quiz={quiz} settings={settings} />;
};
