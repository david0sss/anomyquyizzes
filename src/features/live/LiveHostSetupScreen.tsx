import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Keyboard,
  MousePointerClick,
  Palette,
  Radio,
  Timer,
  Users,
} from 'lucide-react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from '../../context/I18nContext';
import { useAuth } from '../../context/AuthContext';
import { useSeo } from '../../hooks/useSeo';
import { getQuizMetaById, getQuizTitle } from '../../data/tests/catalog';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { Header } from '../../components/layout/Header';
import { Footer } from '../../components/layout/Footer';
import { Button, Card, PillGroup, type PillOption } from '../../components/ui';
import {
  generateClientId,
  generateRoomCode,
  saveLiveSession,
  type LiveGameMode,
  type LiveQuestionCount,
  type LiveSettings,
  type LiveTimeLimit,
} from './types';
import { generateHostKeys, sanitizeAvatarUrl, sanitizeNickname } from './security';

const ROUND_MODES: LiveGameMode[] = ['click', 'type_targeted', 'draw_flag'];

export const LiveHostSetupScreen: React.FC = () => {
  const { testId } = useParams<{ testId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { lang, t, toPath } = useTranslation();
  const { user, profile } = useAuth();

  const quiz = testId ? getQuizMetaById(testId) : undefined;

  const quizTitle = quiz ? getQuizTitle(quiz, lang, t) : '';

  useSeo({
    title: quiz ? t('live.hostSeoTitle', { quiz: quizTitle }) : t('seo.menuTitle'),
    description: t('live.hostSeoDesc'),
    lang,
  });

  const allowedModes = useMemo<LiveGameMode[]>(
    () =>
      ROUND_MODES.filter((m) =>
        quiz ? quiz.availableModes.includes(m) : m === 'click'
      ),
    [quiz]
  );

  // Initialize mode & questionType from LobbyScreen query params if provided
  const [mode, setMode] = useState<LiveGameMode>(() => {
    const paramMode = searchParams.get('mode') as LiveGameMode | null;
    if (paramMode && allowedModes.includes(paramMode)) return paramMode;
    return allowedModes[0] ?? 'click';
  });

  const allowedTypes = useMemo(() => {
    if (mode === 'draw_flag') return [];
    const base = (quiz?.availableQuestionTypes ?? ['name']).filter(
      (qt): qt is 'name' | 'capital' | 'flag' =>
        qt === 'name' || qt === 'capital' || qt === 'flag'
    );
    if (mode === 'type_targeted') {
      return base.filter((qt) => qt === 'name' || qt === 'capital');
    }
    return base;
  }, [quiz, mode]);

  const [questionType, setQuestionType] = useState<'name' | 'capital' | 'flag'>(() => {
    const paramType = searchParams.get('type') as 'name' | 'capital' | 'flag' | null;
    if (paramType && allowedTypes.includes(paramType)) return paramType;
    return allowedTypes[0] ?? 'name';
  });

  const [questionCount, setQuestionCount] = useState<LiveQuestionCount>(10);
  const [timePerQuestion, setTimePerQuestion] = useState<LiveTimeLimit>(() =>
    mode === 'draw_flag' ? 45 : 15
  );
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Keep mode valid if quiz changes
  useEffect(() => {
    if (!allowedModes.includes(mode)) {
      setMode(allowedModes[0] ?? 'click');
    }
  }, [allowedModes, mode]);

  // Keep questionType valid when mode or quiz changes
  useEffect(() => {
    if (allowedTypes.length > 0 && !allowedTypes.includes(questionType)) {
      setQuestionType(allowedTypes[0]);
    }
  }, [allowedTypes, questionType]);

  // Adjust default round timer automatically when switching to/from draw_flag
  useEffect(() => {
    if (mode === 'draw_flag') {
      if (timePerQuestion < 30) setTimePerQuestion(45);
    } else {
      if (timePerQuestion > 30) setTimePerQuestion(15);
    }
  }, [mode, timePerQuestion]);

  if (!quiz) {
    return <Navigate to={toPath('/quizzes')} replace />;
  }

  const modeOptions: PillOption<LiveGameMode>[] = allowedModes.map((m) => ({
    value: m,
    label: t(`lobby.modes.${m}`),
    icon:
      m === 'click' ? (
        <MousePointerClick className="w-4 h-4" />
      ) : m === 'type_targeted' ? (
        <Keyboard className="w-4 h-4" />
      ) : (
        <Palette className="w-4 h-4" />
      ),
  }));

  const countOptions: PillOption<string>[] = [
    ...(quiz.count > 10 ? [{ value: '10', label: '10' }] : []),
    ...(quiz.count > 20 ? [{ value: '20', label: '20' }] : []),
    { value: 'all', label: `${t('live.allQuestions')} (${quiz.count})` },
  ];

  const timeValues: LiveTimeLimit[] =
    mode === 'draw_flag' ? [30, 45, 60] : [10, 15, 30];

  const timeOptions: PillOption<string>[] = timeValues.map((sec) => ({
    value: String(sec),
    label: `${sec}s`,
    icon: <Timer className="w-3.5 h-3.5" />,
  }));

  const typeOptions: PillOption<'name' | 'capital' | 'flag'>[] = allowedTypes.map((qt) => ({
    value: qt,
    label: t(`lobby.questionTypes.${qt}`),
  }));

  const handleCreateRoom = async () => {
    if (!isSupabaseConfigured || creating) return;
    setCreating(true);
    setCreateError(null);
    try {
      const code = generateRoomCode();
      const settings: LiveSettings = {
        mode,
        questionCount,
        timePerQuestion,
        questionType: mode === 'draw_flag' ? 'flag' : questionType,
      };

      const keys = await generateHostKeys();

      if (!supabase) return;
      const { error } = await supabase.from('game_rooms').insert({
        code,
        test_id: quiz.id,
        host_id: user?.id ?? null,
        status: 'lobby',
        settings,
        host_key: keys.publicKey,
      });
      if (error) {
        setCreateError(t('security.roomCreateFailed'));
        return;
      }

      saveLiveSession({
        code,
        role: 'host',
        playerId: user?.id ?? generateClientId(),
        nickname: sanitizeNickname(profile?.displayName, 'Host'),
        avatarUrl: sanitizeAvatarUrl(profile?.avatarUrl),
        testId: quiz.id,
        settings,
        hostPublicKey: keys.publicKey,
        hostPrivateKey: keys.privateKey,
      });

      navigate(toPath(`/live/room/${code}`));
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      <Header />

      <main className="flex-1 max-w-xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 animate-page-enter">
        <div className="mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(toPath(`/quizzes/${quiz.id}`))}
            className="-ml-3"
          >
            <ArrowLeft className="w-4 h-4" />
            {t('live.backToLobby')}
          </Button>
        </div>

        <Card padding="lg" className="space-y-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-pill text-xs font-semibold bg-accent-soft-bg text-accent border border-accent-border mb-3">
              <Radio className="w-3.5 h-3.5" />
              <span>{t('live.badge')}</span>
            </div>
            <h1 className="text-2xl font-bold text-text-primary tracking-tight">
              {t('live.hostTitle', { quiz: quizTitle })}
            </h1>
            <p className="mt-1.5 text-sm text-text-secondary">
              {t('live.hostSubtitle')}
            </p>
          </div>

          {!isSupabaseConfigured && (
            <div className="p-4 rounded-lg bg-warning-soft border border-warning/30 flex items-start gap-2.5 text-xs sm:text-sm text-warning-text leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{t('live.notConfigured')}</span>
            </div>
          )}

          <div className="space-y-5">
            {/* Game Mode selector (click / type_targeted / draw_flag) */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-2.5">
                {t('lobby.modeLabel')}
              </label>
              <PillGroup<LiveGameMode>
                value={mode}
                onChange={setMode}
                options={modeOptions}
              />
            </div>

            {typeOptions.length > 1 && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-2.5">
                  {t('lobby.questionTypeLabel')}
                </label>
                <PillGroup<'name' | 'capital' | 'flag'>
                  value={questionType}
                  onChange={setQuestionType}
                  options={typeOptions}
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-2.5">
                {t('live.questionsLabel')}
              </label>
              <PillGroup<string>
                value={String(questionCount)}
                onChange={(val) =>
                  setQuestionCount(val === 'all' ? 'all' : (Number(val) as 10 | 20))
                }
                options={countOptions}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-2.5">
                {t('live.timeLabel')}
              </label>
              <PillGroup<string>
                variant="segmented"
                value={String(timePerQuestion)}
                onChange={(val) => setTimePerQuestion(Number(val) as LiveTimeLimit)}
                options={timeOptions}
              />
            </div>
          </div>

          {createError && (
            <p className="text-xs text-warning-text bg-warning-soft border border-warning/30 rounded-lg px-3 py-2 text-start">
              {createError}
            </p>
          )}

          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={handleCreateRoom}
            disabled={!isSupabaseConfigured || creating}
          >
            <Users className="w-4 h-4" />
            <span>{creating ? t('live.creatingRoom') : t('live.createRoom')}</span>
          </Button>
        </Card>
      </main>
      <Footer testId={quiz.id} />
    </div>
  );
};
