import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpDown,
  CheckCheck,
  HelpCircle,
  Info,
  Keyboard,
  MousePointerClick,
  Palette,
  Play,
  Radio,
  Timer,
  Volume2,
  Zap,
} from 'lucide-react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from '../context/I18nContext';
import { useFeedback } from '../context/FeedbackContext';
import { useSeo } from '../hooks/useSeo';
import {
  getQuizDescription,
  getQuizMetaById,
  getQuizTitle,
  loadQuizById,
} from '../data/tests/catalog';
import { getSavedLobbySettings, saveLobbySettings } from '../utils/storage';
import { loadTriviaLocale } from '../utils/triviaI18n';
import { trackEvent } from '../utils/analytics';
import { recordQuizLaunch } from '../utils/recommendations';
import type { GameMode, GameSettings, QuestionType, QuizMeta } from '../types/quiz';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { AdSlot, Button, Card, PillGroup, type PillOption } from '../components/ui';

function getAllowedQuestionTypes(quiz: QuizMeta, mode: GameMode): QuestionType[] {
  if (mode === 'draw_flag') {
    return [];
  }
  if (mode === 'type_blitz' || mode === 'type_targeted') {
    return quiz.availableQuestionTypes.filter((qt) => qt === 'name' || qt === 'capital');
  }
  return quiz.availableQuestionTypes;
}

export const LobbyScreen: React.FC = () => {
  const { testId } = useParams<{ testId: string }>();
  const navigate = useNavigate();
  const { lang, t, toPath } = useTranslation();
  const { openBugReport } = useFeedback();

  const quiz = testId ? getQuizMetaById(testId) : undefined;

  const quizTitle = quiz ? getQuizTitle(quiz, lang, t) : '';
  const quizDescription = quiz ? getQuizDescription(quiz, lang, t) : '';

  useSeo({
    title: quiz ? t('seo.lobbyTitle', { quiz: quizTitle }) : t('seo.menuTitle'),
    description: quiz
      ? t('seo.lobbyDescription', { description: quizDescription })
      : t('seo.menuDescription'),
    lang,
  });

  const [settings, setSettings] = useState<GameSettings>(() => {
    const saved = getSavedLobbySettings();
    const initialMode =
      saved.mode && quiz?.availableModes.includes(saved.mode)
        ? saved.mode
        : quiz?.availableModes[0] ?? 'click';
    const initialType =
      saved.questionType && quiz?.availableQuestionTypes.includes(saved.questionType)
        ? saved.questionType
        : quiz?.availableQuestionTypes[0] ?? 'name';
    return {
      mode: initialMode,
      questionType: initialType,
      timerEnabled: saved.timerEnabled ?? true,
    };
  });

  // Persist user preferences whenever settings change
  useEffect(() => {
    saveLobbySettings(settings);
  }, [settings]);

  // Prefetch quiz config JSON (and trivia locale if applicable) in the background so Start feels instant
  useEffect(() => {
    if (testId && quiz) {
      void loadQuizById(testId);
      if (quiz.isTrivia) {
        void loadTriviaLocale(testId, lang);
      }
    }
  }, [testId, quiz, lang]);

  // Reset settings if testId changes
  useEffect(() => {
    if (!quiz) return;
    setSettings((prev) => ({
      mode: quiz.availableModes.includes(prev.mode) ? prev.mode : quiz.availableModes[0],
      questionType: quiz.availableQuestionTypes.includes(prev.questionType)
        ? prev.questionType
        : quiz.availableQuestionTypes[0],
      timerEnabled: prev.timerEnabled,
    }));
  }, [quiz]);

  const allowedQuestionTypes = useMemo(
    () => (quiz ? getAllowedQuestionTypes(quiz, settings.mode) : []),
    [quiz, settings.mode]
  );

  useEffect(() => {
    if (
      allowedQuestionTypes.length > 0 &&
      !allowedQuestionTypes.includes(settings.questionType)
    ) {
      setSettings((prev) => ({
        ...prev,
        questionType: allowedQuestionTypes[0],
      }));
    }
  }, [allowedQuestionTypes, settings.questionType]);

  if (!quiz) {
    return <Navigate to={toPath('/quizzes')} replace />;
  }

  const modeOptions: PillOption<GameMode>[] = quiz.availableModes.map((mode) => ({
    value: mode,
    label: t(`lobby.modes.${mode}`),
    icon:
      mode === 'click' ? (
        <MousePointerClick className="w-4 h-4" />
      ) : mode === 'type_targeted' ? (
        <Keyboard className="w-4 h-4" />
      ) : mode === 'type_blitz' ? (
        <Zap className="w-4 h-4" />
      ) : mode === 'trivia' ? (
        <HelpCircle className="w-4 h-4" />
      ) : mode === 'true_false' ? (
        <CheckCheck className="w-4 h-4" />
      ) : mode === 'higher_lower' ? (
        <ArrowUpDown className="w-4 h-4" />
      ) : mode === 'audio' ? (
        <Volume2 className="w-4 h-4" />
      ) : (
        <Palette className="w-4 h-4" />
      ),
  }));

  const questionTypeOptions: PillOption<QuestionType>[] = allowedQuestionTypes.map((qt) => ({
    value: qt,
    label: t(`lobby.questionTypes.${qt}`),
  }));

  const timerOptions: PillOption<'on' | 'off'>[] = [
    { value: 'on', label: t('lobby.timerOn'), icon: <Timer className="w-3.5 h-3.5" /> },
    { value: 'off', label: t('lobby.timerOff') },
  ];

  const handleStart = () => {
    recordQuizLaunch(quiz.id);
    trackEvent('quiz_started', {
      quizId: quiz.id,
      mode: settings.mode,
      questionType: settings.mode === 'draw_flag' ? 'flag' : settings.questionType,
      timerEnabled: settings.timerEnabled,
    });
    const params = new URLSearchParams({
      mode: settings.mode,
      type: settings.mode === 'draw_flag' ? 'flag' : settings.questionType,
      timer: settings.timerEnabled ? '1' : '0',
    });
    navigate(`${toPath(`/quizzes/${quiz.id}/play`)}?${params.toString()}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      <Header />

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 animate-page-enter">
        <div className="mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(toPath('/quizzes'))}
            className="-ml-3"
          >
            <ArrowLeft className="w-4 h-4" />
            {t('lobby.backToMenu')}
          </Button>
        </div>

        <Card padding="lg" className="space-y-7">
          <div>
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
                {quizTitle}
              </h1>
              <span className="px-3 py-1 rounded-pill text-xs font-medium bg-surface-muted text-text-secondary border border-border">
                {t('menu.questionsCount', { count: quiz.count })}
              </span>
            </div>
            <p className="mt-2 text-sm text-text-secondary">
              {quizDescription}
            </p>
          </div>

          <div
            key={settings.mode}
            className="p-4 rounded-lg bg-accent-soft-bg border border-accent-border flex items-start gap-3 animate-question-enter"
          >
            <Info className="w-4 h-4 text-accent shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-text-primary leading-relaxed">
              <span className="font-semibold block mb-0.5">{t('lobby.rulesTitle')}</span>
              <span className="text-text-secondary">
                {t(`lobby.rules.${settings.mode}`)}
              </span>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-2.5">
                {t('lobby.modeLabel')}
              </label>
              <PillGroup<GameMode>
                value={settings.mode}
                onChange={(mode) => {
                  setSettings((prev) => ({ ...prev, mode }));
                  trackEvent('mode_selected', { quizId: quiz.id, mode });
                }}
                options={modeOptions}
              />
            </div>

            {questionTypeOptions.length > 1 && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-2.5">
                  {t('lobby.questionTypeLabel')}
                </label>
                <PillGroup<QuestionType>
                  value={settings.questionType}
                  onChange={(questionType) =>
                    setSettings((prev) => ({ ...prev, questionType }))
                  }
                  options={questionTypeOptions}
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-2.5">
                {t('lobby.timerLabel')}
              </label>
              <PillGroup<'on' | 'off'>
                variant="segmented"
                value={settings.timerEnabled ? 'on' : 'off'}
                onChange={(val) =>
                  setSettings((prev) => ({ ...prev, timerEnabled: val === 'on' }))
                }
                options={timerOptions}
              />
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <Button variant="primary" size="lg" fullWidth onClick={handleStart}>
              <Play className="w-4 h-4 fill-current" />
              {t('lobby.startButton')}
            </Button>
            {!quiz.isTrivia && (
              <Button
                variant="secondary"
                size="lg"
                fullWidth
                onClick={() => {
                  const liveMode =
                    settings.mode === 'type_blitz' ? 'type_targeted' : settings.mode;
                  const liveParams = new URLSearchParams({
                    mode: liveMode,
                    type: liveMode === 'draw_flag' ? 'flag' : settings.questionType,
                  });
                  navigate(`${toPath(`/live/host/${quiz.id}`)}?${liveParams.toString()}`);
                }}
              >
                <Radio className="w-4 h-4 text-accent" />
                {t('live.playWithFriends')}
              </Button>
            )}
          </div>

          <p className="text-xs text-text-muted text-center leading-relaxed">
            {t('footer.aiDisclaimer')}{' '}
            <button
              type="button"
              onClick={() => openBugReport(quiz.id)}
              className="font-medium text-accent hover:underline cursor-pointer"
            >
              {t('footer.reportBug')}
            </button>
          </p>
        </Card>

        <AdSlot placement="lobby" className="mt-6" />
      </main>
      <Footer testId={quiz.id} />
    </div>
  );
};
