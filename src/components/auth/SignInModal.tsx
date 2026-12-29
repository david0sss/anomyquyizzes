import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Mail, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from '../../context/I18nContext';
import { Button } from '../ui';

const GoogleIcon: React.FC = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <path
      fill="#34A853"
      d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);

export const SignInModal: React.FC = () => {
  const { t } = useTranslation();
  const {
    authModalOpen,
    closeAuthModal,
    isConfigured,
    signInWithGoogle,
    signInWithEmail,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!authModalOpen) {
      setErrorMsg(null);
      setMagicLinkSent(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  const handleGoogle = async () => {
    setErrorMsg(null);
    setSubmitting(true);
    const res = await signInWithGoogle();
    setSubmitting(false);
    if (res.error) {
      setErrorMsg(
        res.error === 'SUPABASE_NOT_CONFIGURED'
          ? t('auth.notConfigured')
          : res.error
      );
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setErrorMsg(null);
    setSubmitting(true);
    const res = await signInWithEmail(email.trim());
    setSubmitting(false);
    if (res.error) {
      setErrorMsg(
        res.error === 'SUPABASE_NOT_CONFIGURED'
          ? t('auth.notConfigured')
          : res.error
      );
    } else {
      setMagicLinkSent(true);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('auth.signInTitle')}
      onClick={closeAuthModal}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-page-enter"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-xl bg-surface border border-border-strong shadow-lg p-6 space-y-5 animate-hint-pop"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-text-primary">
              {t('auth.signInTitle')}
            </h2>
            <p className="mt-1 text-xs text-text-secondary">
              {t('auth.signInSubtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close"
            className="p-1.5 rounded-md text-text-muted hover:text-text-primary hover:bg-surface-muted transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!isConfigured && (
          <div className="p-3.5 rounded-lg bg-warning-soft border border-warning/30 flex items-start gap-2.5 text-xs text-warning-text leading-relaxed">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{t('auth.notConfigured')}</span>
          </div>
        )}

        {errorMsg && isConfigured && (
          <div className="p-3 rounded-lg bg-danger-soft border border-danger/30 text-xs text-danger-text">
            {errorMsg}
          </div>
        )}

        {magicLinkSent ? (
          <div className="p-4 rounded-lg bg-success-soft border border-success/30 flex items-start gap-2.5 text-xs sm:text-sm text-success-text">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{t('auth.magicLinkSent', { email })}</span>
          </div>
        ) : (
          <div className="space-y-4">
            <Button
              variant="secondary"
              size="md"
              fullWidth
              onClick={handleGoogle}
              disabled={!isConfigured || submitting}
            >
              <GoogleIcon />
              <span>{t('auth.continueWithGoogle')}</span>
            </Button>

            <div className="relative flex items-center justify-center">
              <div className="w-full border-t border-border" />
              <span className="px-2.5 bg-surface text-[11px] uppercase tracking-wider text-text-muted">
                {t('auth.orDivider')}
              </span>
              <div className="w-full border-t border-border" />
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('auth.emailPlaceholder')}
                disabled={!isConfigured || submitting}
                className="w-full px-3.5 py-2 text-sm bg-surface border border-border-strong rounded-md text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent disabled:opacity-50"
              />
              <Button
                type="submit"
                variant="primary"
                size="md"
                fullWidth
                disabled={!isConfigured || submitting || !email.trim()}
              >
                <Mail className="w-4 h-4" />
                <span>{t('auth.sendMagicLink')}</span>
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
