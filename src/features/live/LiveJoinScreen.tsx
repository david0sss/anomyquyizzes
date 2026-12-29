import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Radio } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from '../../context/I18nContext';
import { useAuth } from '../../context/AuthContext';
import { useSeo } from '../../hooks/useSeo';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { Header } from '../../components/layout/Header';
import { Footer } from '../../components/layout/Footer';
import { Button, Card } from '../../components/ui';
import {
  formatRoomCode,
  generateClientId,
  normalizeRoomCode,
  saveLiveSession,
  type LiveSettings,
} from './types';
import { sanitizeAvatarUrl, sanitizeNickname } from './security';

export const LiveJoinScreen: React.FC = () => {
  const { roomCode: paramCode } = useParams<{ roomCode?: string }>();
  const navigate = useNavigate();
  const { lang, t, toPath } = useTranslation();
  const { user, profile } = useAuth();

  useSeo({
    title: t('live.joinSeoTitle'),
    description: t('live.joinSeoDesc'),
    lang,
  });

  const [codeInput, setCodeInput] = useState(() =>
    paramCode ? formatRoomCode(paramCode) : ''
  );
  const [nickname, setNickname] = useState(() => profile?.displayName ?? '');
  const [joining, setJoining] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (profile?.displayName && !nickname) {
      setNickname(profile.displayName);
    }
  }, [profile?.displayName, nickname]);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!isSupabaseConfigured || !supabase) {
      setErrorMsg(t('live.notConfigured'));
      return;
    }

    const cleanCode = normalizeRoomCode(codeInput);
    if (cleanCode.length !== 6) {
      setErrorMsg(t('live.invalidPin'));
      return;
    }

    const trimmedNick = sanitizeNickname(nickname);
    if (!trimmedNick) {
      setErrorMsg(t('live.nicknameRequired'));
      return;
    }

    setJoining(true);
    try {
      let testId: string | undefined;
      let settings: LiveSettings | undefined;

      // Validate room in game_rooms table if it exists
      const { data, error } = await supabase
        .from('game_rooms')
        .select('code, test_id, status, settings, host_key')
        .eq('code', cleanCode)
        .maybeSingle();

      if (error || !data || typeof data.host_key !== 'string') {
        setErrorMsg(t('security.roomNotFound'));
        setJoining(false);
        return;
      }

      if (data) {
        if (data.status === 'finished') {
          setErrorMsg(t('live.roomFinished'));
          setJoining(false);
          return;
        }
        testId = data.test_id as string;
        settings = data.settings as LiveSettings;
      }

      saveLiveSession({
        code: cleanCode,
        role: 'player',
        playerId: user?.id ?? generateClientId(),
        nickname: trimmedNick,
        avatarUrl: sanitizeAvatarUrl(profile?.avatarUrl),
        testId,
        settings,
        hostPublicKey: data.host_key as string,
      });

      navigate(toPath(`/live/room/${cleanCode}`));
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      <Header />

      <main className="flex-1 flex items-center justify-center px-4 py-10 animate-page-enter">
        <Card padding="lg" className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill text-xs font-semibold bg-accent-soft-bg text-accent border border-accent-border">
              <Radio className="w-3.5 h-3.5" />
              <span>{t('live.badge')}</span>
            </div>
            <h1 className="text-2xl font-bold text-text-primary tracking-tight">
              {t('live.joinTitle')}
            </h1>
            <p className="text-sm text-text-secondary">{t('live.joinSubtitle')}</p>
          </div>

          {!isSupabaseConfigured && (
            <div className="p-3.5 rounded-lg bg-warning-soft border border-warning/30 flex items-start gap-2.5 text-xs text-warning-text leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{t('live.notConfigured')}</span>
            </div>
          )}

          {errorMsg && isSupabaseConfigured && (
            <div className="p-3 rounded-lg bg-danger-soft border border-danger/30 text-xs text-danger-text text-center">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleJoin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-1.5">
                {t('live.pinLabel')}
              </label>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={codeInput}
                onChange={(e) => setCodeInput(formatRoomCode(e.target.value))}
                placeholder="482 910"
                className="w-full px-4 py-3 text-center text-2xl font-bold tracking-[0.22em] tabular-nums bg-surface border border-border-strong rounded-lg text-text-primary placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-1.5">
                {t('live.nicknameLabel')}
              </label>
              <input
                type="text"
                maxLength={24}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder={t('live.nicknamePlaceholder')}
                className="w-full px-4 py-2.5 text-base bg-surface border border-border-strong rounded-lg text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={!isSupabaseConfigured || joining}
            >
              <span>{joining ? t('live.joining') : t('live.joinButton')}</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>
        </Card>
      </main>
      <Footer />
    </div>
  );
};
