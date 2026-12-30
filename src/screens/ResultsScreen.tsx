import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, LayoutGrid, RotateCcw, Share2, Timer } from 'lucide-react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from '../context/I18nContext';
import { useSeo } from '../hooks/useSeo';
import {
  getQuizMetaById,
  getQuizTitle,
  loadQuizById,
  resolveQuizEntity,
} from '../data/tests/catalog';
import type { EntityResult, FeedbackRanges, GameSettings, QuizConfig } from '../types/quiz';
import type { GameSummary } from '../hooks/useGameEngine';
import { formatDuration } from '../utils/textMatch';
import {
  getCachedTriviaLocale,
  loadTriviaLocale,
  resolveTriviaQuestionText,
  type TriviaLocaleMap,
} from '../utils/triviaI18n';
import { generateShareCard } from '../utils/shareCard';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { AdSlot, Button, Card, FlagBadge } from '../components/ui';

const ShareResultModal = lazy(() =>
  import('../components/results/ShareResultModal').then((m) => ({
    default: m.ShareResultModal,
  }))
);

interface ResultsLocationState {
  summary?: GameSummary;
  settings?: GameSettings;
}

function getFeedbackRangeKey(accuracy: number): keyof FeedbackRanges {
  if (accuracy >= 100) return 'range100';
  if (accuracy >= 81) return 'range81_99';
  if (accuracy >= 51) return 'range51_80';
  if (accuracy >= 26) return 'range26_50';
  return 'range0_25';
}

function getBadgeClasses(status: EntityResult['status']): string {
  switch (status) {
    case 'wrong':
      return 'bg-danger-soft text-danger-text';
    case 'retry3':
      return 'bg-orange-soft text-orange-text';
    case 'retry2':
      return 'bg-warning-soft text-warning-text';
    case 'correct':
    default:
      return 'bg-success-soft text-success-text';
  }
}

export const ResultsScreen: React.FC = () => {
  const { testId } = useParams<{ testId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { lang, t, getEntity: getGlobalEntity, getFeedbackList, toPath, ensureEntitiesLoaded } =
    useTranslation();

  useEffect(() => {
    ensureEntitiesLoaded();
  }, [ensureEntitiesLoaded]);

  const meta = testId ? getQuizMetaById(testId) : undefined;
  const resolvedQuizTitle = meta ? getQuizTitle(meta, lang, t) : '';

  useSeo({
    title: meta
      ? t('seo.resultsTitle', { quiz: resolvedQuizTitle })
      : t('seo.menuTitle'),
    description: meta
      ? t('seo.resultsDescription', { quiz: resolvedQuizTitle })
      : t('seo.menuDescription'),
    lang,
  });
  const [quiz, setQuiz] = useState<QuizConfig | null>(null);
  const [triviaLocaleMap, setTriviaLocaleMap] = useState<TriviaLocaleMap | null>(null);
  const getEntity = (id: string) => resolveQuizEntity(quiz, id, lang, getGlobalEntity);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareImageUrl, setShareImageUrl] = useState<string | null>(null);
  const [isGeneratingShare, setIsGeneratingShare] = useState(false);
  const state = (location.state ?? {}) as ResultsLocationState;
  const summary = state.summary;
  const settings = state.settings;

  useEffect(() => {
    if (!testId || !meta) return;
    let active = true;
    loadQuizById(testId).then((loaded) => {
      if (active) setQuiz(loaded);
    });
    return () => {
      active = false;
    };
  }, [testId, meta]);

  useEffect(() => {
    if (!quiz) {
      setTriviaLocaleMap(null);
      return;
    }
    const hasQuestions = Boolean(quiz.triviaQuestions?.length || quiz.higherLowerItems?.length);
    const hasInline = Boolean(
      quiz.triviaQuestions?.[0]?.locales[lang] || quiz.higherLowerItems?.[0]?.locales[lang]
    );
    if (!hasQuestions || hasInline) {
      setTriviaLocaleMap(null);
      return;
    }
    const cached = getCachedTriviaLocale(quiz.id, lang);
    if (cached) {
      setTriviaLocaleMap(cached);
      return;
    }
    let active = true;
    loadTriviaLocale(quiz.id, lang).then((loaded) => {
      if (active) setTriviaLocaleMap(loaded);
    });
    return () => {
      active = false;
    };
  }, [quiz, lang]);

  const commentIndex = useMemo(() => {
    if (!summary) return 0;
    const rangeKey = getFeedbackRangeKey(summary.accuracyPercent);
    const list = getFeedbackList(rangeKey);
    return list.length > 0 ? Math.floor(Math.random() * list.length) : 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [summary]);

  if (!meta) {
    return <Navigate to={toPath('/quizzes')} replace />;
  }

  if (!summary || !settings) {
    return <Navigate to={toPath(`/quizzes/${meta.id}`)} replace />;
  }

  const feedbackList = getFeedbackList(getFeedbackRangeKey(summary.accuracyPercent));
  const comment = feedbackList[commentIndex % Math.max(1, feedbackList.length)] ?? '';

  const entityMap = new Map((quiz?.entities ?? []).map((e) => [e.id, e]));
  const triviaMap = new Map((quiz?.triviaQuestions ?? []).map((q) => [q.id, q]));
  const hlMap = new Map((quiz?.higherLowerItems ?? []).map((h) => [h.id, h]));

  const mistakes = summary.results
    .filter((r) => r.status !== 'correct')
    .sort((a, b) => a.score - b.score);

  const guessedTotal =
    summary.correctFirstTry + summary.correctRetry2 + summary.correctRetry3;

  const accentScoreClass =
    summary.accuracyPercent >= 81
      ? 'text-success-text'
      : summary.accuracyPercent >= 60
      ? 'text-warning-text'
      : summary.accuracyPercent >= 40
      ? 'text-orange-text'
      : 'text-danger-text';

  const handlePlayAgain = () => {
    const params = new URLSearchParams({
      mode: settings.mode,
      type: settings.mode === 'draw_flag' ? 'flag' : settings.questionType,
      timer: settings.timerEnabled ? '1' : '0',
    });
    navigate(`${toPath(`/quizzes/${meta.id}/play`)}?${params.toString()}`);
  };

  const quizTitle = resolvedQuizTitle;
  const modeLabel = t(`lobby.modes.${settings.mode}`);
  const shareUrl = `${window.location.origin}${toPath(`/quizzes/${meta.id}`)}`;
  const shareText = t('results.share.shareMessage', {
    accuracy: summary.accuracyPercent,
    quiz: quizTitle,
    mode: modeLabel,
  });

  const handleShareClick = async () => {
    if (isGeneratingShare) return;
    setIsGeneratingShare(true);
    try {
      const card = await generateShareCard({
        quizTitle,
        modeLabel,
        accuracyPercent: summary.accuracyPercent,
        guessedText: `${t('results.guessedLabel')}: ${guessedTotal} / ${summary.totalCount}`,
        timeText: settings.timerEnabled
          ? `${t('results.timeLabel')}: ${formatDuration(summary.elapsedSeconds)}`
          : undefined,
        comment,
        siteHost: window.location.host || 'AnomyQuizzes',
      });

      setShareImageUrl(card.dataUrl);

      const pngFile = new File([card.blob], `anomyquizzes-${meta.id}.png`, {
        type: 'image/png',
      });
      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [pngFile] })
      ) {
        try {
          await navigator.share({
            title: quizTitle,
            text: shareText,
            url: shareUrl,
            files: [pngFile],
          });
          return;
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') {
            return;
          }
        }
      }

      setShareModalOpen(true);
    } finally {
      setIsGeneratingShare(false);
    }
  };

  const renderBadgeLabel = (item: EntityResult): string => {
    if (settings.mode === 'draw_flag') {
      return t('results.drawScoreBadge', { score: Math.round(item.score * 100) });
    }
    if (item.status === 'wrong') return t('results.wrongBadge');
    if (item.status === 'retry3') return t('results.retry3Badge');
    return t('results.retry2Badge');
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      <Header />

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 animate-page-enter">
        <Card padding="lg" className="space-y-7">
          {/* Header & Score */}
          <div className="text-center space-y-3 animate-hint-pop">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent-soft-bg text-accent border border-accent-border">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                {quizTitle} · {t(`lobby.modes.${settings.mode}`)}
              </p>
              <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-text-primary">
                {t('results.title')}
              </h1>
            </div>

            <div
              className={`text-5xl sm:text-6xl font-bold tabular-nums tracking-tight ${accentScoreClass}`}
            >
              {summary.accuracyPercent}%
            </div>

            {comment && (
              <p className="max-w-md mx-auto text-sm sm:text-base text-text-secondary leading-relaxed">
                {comment}
              </p>
            )}
          </div>

          {/* Stats Row */}
          <div
            className={`grid gap-3 ${
              settings.timerEnabled ? 'grid-cols-3' : 'grid-cols-2'
            }`}
          >
            <div className="p-3.5 rounded-lg bg-surface-muted/70 border border-border text-center">
              <span className="block text-xs text-text-muted">
                {t('results.accuracyLabel')}
              </span>
              <span className="mt-1 block text-lg font-bold text-text-primary tabular-nums">
                {summary.accuracyPercent}%
              </span>
            </div>

            <div className="p-3.5 rounded-lg bg-surface-muted/70 border border-border text-center">
              <span className="block text-xs text-text-muted">
                {t('results.guessedLabel')}
              </span>
              <span className="mt-1 block text-lg font-bold text-text-primary tabular-nums">
                {guessedTotal} / {summary.totalCount}
              </span>
            </div>

            {settings.timerEnabled && (
              <div className="p-3.5 rounded-lg bg-surface-muted/70 border border-border text-center">
                <span className="inline-flex items-center gap-1 text-xs text-text-muted">
                  <Timer className="w-3 h-3" />
                  {t('results.timeLabel')}
                </span>
                <span className="mt-1 block text-lg font-bold text-text-primary tabular-nums">
                  {formatDuration(summary.elapsedSeconds)}
                </span>
              </div>
            )}
          </div>

          {/* Mistakes Review List */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-3">
              {t('results.mistakesTitle')}
            </h2>

            {mistakes.length === 0 ? (
              <div className="p-4 rounded-lg bg-success-soft border border-success/25 flex items-center gap-3 text-success-text text-sm font-medium">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{t('results.noMistakes')}</span>
              </div>
            ) : (
              <div className="max-h-64 overflow-y-auto divide-y divide-border rounded-lg border border-border bg-surface">
                {mistakes.map((item) => {
                  const hlItem = hlMap.get(item.entityId);
                  if (hlItem) {
                    const loaded = triviaLocaleMap?.[hlItem.id];
                    const name = loaded?.question ?? (hlItem.locales[lang] ?? hlItem.locales.en)?.name ?? hlItem.id;
                    const unit = loaded?.explanation ?? (hlItem.locales[lang] ?? hlItem.locales.en)?.unit ?? '';
                    return (
                      <div
                        key={item.entityId}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-sm"
                      >
                        <div className="min-w-0 text-start">
                          <span className="font-medium text-text-primary block truncate">
                            {name}
                          </span>
                          <span className="text-text-muted text-xs block mt-0.5">
                            {hlItem.displayValue} {unit}
                          </span>
                        </div>
                        <span
                          className={`shrink-0 px-2.5 py-0.5 rounded-pill text-xs font-medium ${getBadgeClasses(
                            item.status
                          )}`}
                        >
                          {renderBadgeLabel(item)}
                        </span>
                      </div>
                    );
                  }

                  const triviaQ = triviaMap.get(item.entityId);
                  if (triviaQ) {
                    const qLoc = resolveTriviaQuestionText(triviaQ, lang, triviaLocaleMap);
                    const correctAnswer = qLoc?.options[triviaQ.correctIndex] ?? '';
                    return (
                      <div
                        key={item.entityId}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-sm"
                      >
                        <div className="min-w-0 text-start">
                          <span className="font-medium text-text-primary block truncate">
                            {qLoc?.question}
                          </span>
                          {correctAnswer && (
                            <span className="text-success-text text-xs block mt-0.5">
                              {correctAnswer}
                            </span>
                          )}
                        </div>
                        <span
                          className={`shrink-0 px-2.5 py-0.5 rounded-pill text-xs font-medium ${getBadgeClasses(
                            item.status
                          )}`}
                        >
                          {renderBadgeLabel(item)}
                        </span>
                      </div>
                    );
                  }

                  const entity = entityMap.get(item.entityId);
                  const loc = getEntity(item.entityId);
                  return (
                    <div
                      key={item.entityId}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-sm"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <FlagBadge
                          flagCode={entity?.flagCode}
                          flagUrl={entity?.flagUrl}
                          alt={loc.name}
                          size="sm"
                        />
                        <div className="truncate">
                          <span className="font-medium text-text-primary">{loc.name}</span>
                          {loc.capital && (
                            <span className="text-text-muted ml-2 text-xs">
                              ({loc.capital})
                            </span>
                          )}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 px-2.5 py-0.5 rounded-pill text-xs font-medium ${getBadgeClasses(
                          item.status
                        )}`}
                      >
                        {renderBadgeLabel(item)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <Button variant="primary" size="lg" fullWidth onClick={handlePlayAgain}>
              <RotateCcw className="w-4 h-4" />
              {t('results.playAgain')}
            </Button>
            <Button
              variant="secondary"
              size="lg"
              fullWidth
              onClick={handleShareClick}
              disabled={isGeneratingShare}
            >
              <Share2 className="w-4 h-4 text-accent" />
              {isGeneratingShare
                ? t('results.share.generating')
                : t('results.share.button')}
            </Button>
          </div>

          <Button
            variant="ghost"
            size="md"
            fullWidth
            onClick={() => navigate(toPath('/quizzes'))}
          >
            <LayoutGrid className="w-4 h-4" />
            {t('results.backToMenu')}
          </Button>
        </Card>

        <AdSlot placement="results" className="mt-6" />
      </main>
      <Footer testId={meta.id} />

      <Suspense fallback={null}>
        <ShareResultModal
          open={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          imageDataUrl={shareImageUrl}
          shareText={shareText}
          shareUrl={shareUrl}
          fileName={`anomyquizzes-${meta.id}.png`}
        />
      </Suspense>
    </div>
  );
};
