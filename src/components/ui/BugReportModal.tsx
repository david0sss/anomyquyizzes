import React, { useEffect, useMemo, useState } from 'react';
import { Bug, CheckCircle2, Mail, Send, X } from 'lucide-react';
import { useFeedback } from '../../context/FeedbackContext';
import { useTranslation } from '../../context/I18nContext';
import { useTheme } from '../../context/ThemeContext';
import { clip, submitFeedback, TURNSTILE_SITE_KEY } from '../../utils/feedbackSubmit';
import { TurnstileWidget } from './TurnstileWidget';
import { Button, PillGroup, type PillOption } from './index';

type BugCategory = 'map' | 'translation' | 'ui' | 'other';

const RATE_LIMIT_KEY = 'anomy_last_bug_report_at';
const RATE_LIMIT_MS = 30_000;
const SUPPORT_EMAIL = 'info@anomy.be';

export const BugReportModal: React.FC = () => {
  const { bugModalOpen, bugContextTestId, closeBugReport } = useFeedback();
  const { lang, t } = useTranslation();
  const { theme } = useTheme();

  const [category, setCategory] = useState<BugCategory>('map');
  const [description, setDescription] = useState('');
  const [replyEmail, setReplyEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [widgetKey, setWidgetKey] = useState(0); // Hidden bot trap
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showMailtoFallback, setShowMailtoFallback] = useState(false);

  useEffect(() => {
    if (!bugModalOpen) {
      setErrorMsg(null);
      setShowMailtoFallback(false);
      setSubmitted(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeBugReport();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bugModalOpen, closeBugReport]);

  const categoryOptions: PillOption<BugCategory>[] = useMemo(
    () => [
      { value: 'map', label: t('bugReport.types.map') },
      { value: 'translation', label: t('bugReport.types.translation') },
      { value: 'ui', label: t('bugReport.types.ui') },
      { value: 'other', label: t('bugReport.types.other') },
    ],
    [t]
  );

  if (!bugModalOpen) return null;

  const buildContextPayload = () => ({
    category,
    description: description.trim().slice(0, 2000),
    reply_email: clip(replyEmail.trim(), 254),
    page_url: window.location.href.slice(0, 2048),
    test_id: clip(bugContextTestId, 64),
    lang: lang.slice(0, 10),
    theme,
    viewport: `${window.innerWidth}x${window.innerHeight}`.slice(0, 32),
    user_agent: navigator.userAgent.slice(0, 512),
  });

  const buildMailtoHref = () => {
    const ctx = buildContextPayload();
    const subject = `[AnomyQuizzes Bug: ${ctx.category}]${ctx.test_id ? ` ${ctx.test_id}` : ''}`;
    const body = [
      ctx.description,
      '',
      '--- Context ---',
      `URL: ${ctx.page_url}`,
      ctx.test_id ? `Test: ${ctx.test_id}` : null,
      `Lang: ${ctx.lang} | Theme: ${ctx.theme} | Viewport: ${ctx.viewport}`,
    ]
      .filter(Boolean)
      .join('\n');
    return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const finishSuccess = () => {
    try {
      sessionStorage.setItem(RATE_LIMIT_KEY, String(Date.now()));
    } catch {
      // Ignore
    }
    setSubmitted(true);
    setDescription('');
    setReplyEmail('');
    window.setTimeout(() => {
      closeBugReport();
    }, 2200);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (description.trim().length < 5 || submitting) return;

    setErrorMsg(null);
    setShowMailtoFallback(false);

    // Honeypot triggered by bot -> silently pretend success
    if (honeypot.trim().length > 0) {
      finishSuccess();
      return;
    }

    // 30-second client-side rate limit
    try {
      const lastStr = sessionStorage.getItem(RATE_LIMIT_KEY);
      if (lastStr) {
        const elapsed = Date.now() - Number(lastStr);
        if (elapsed < RATE_LIMIT_MS) {
          const left = Math.ceil((RATE_LIMIT_MS - elapsed) / 1000);
          setErrorMsg(t('bugReport.rateLimited', { seconds: left }));
          return;
        }
      }
    } catch {
      // Ignore
    }

    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      setErrorMsg(t('security.captchaRequired'));
      return;
    }

    setSubmitting(true);
    const payload = buildContextPayload();

    try {
      // 1. Primary: Supabase (direct anonymous INSERT, or Turnstile-verified Edge Function)
      if (await submitFeedback('bug_reports', payload, turnstileToken ?? undefined)) {
        finishSuccess();
        return;
      }

      // 2. Secondary: Web3Forms API if configured
      const web3FormsKey = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;
      if (web3FormsKey) {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: web3FormsKey,
            subject: `[AnomyQuizzes Bug: ${payload.category}] ${payload.test_id ?? ''}`,
            ...payload,
          }),
        });
        if (res.ok) {
          finishSuccess();
          return;
        }
      }

      // 3. Fallback: offer prefilled mailto:info@anomy.be
      setShowMailtoFallback(true);
    } catch {
      setShowMailtoFallback(true);
    } finally {
      setSubmitting(false);
      setTurnstileToken(null);
      setWidgetKey((k) => k + 1);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('bugReport.title')}
      onClick={closeBugReport}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl bg-surface border border-border-strong shadow-lg p-5 sm:p-6 space-y-5 animate-hint-pop"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-lg bg-accent-soft-bg border border-accent-border text-accent flex items-center justify-center shrink-0 mt-0.5">
              <Bug className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-text-primary leading-tight">
                {t('bugReport.title')}
              </h2>
              <p className="mt-1 text-xs text-text-secondary">
                {t('bugReport.subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeBugReport}
            aria-label="Close"
            className="p-1.5 rounded-md text-text-muted hover:text-text-primary hover:bg-surface-muted transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="py-6 text-center space-y-2.5 animate-hint-pop">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-success-soft text-success-text mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-text-primary">
              {t('bugReport.successTitle')}
            </h3>
            <p className="text-sm text-text-secondary">{t('bugReport.successMessage')}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Hidden honeypot field (anti-spam) */}
            <input
              type="text"
              name="website"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-2">
                {t('bugReport.typeLabel')}
              </label>
              <PillGroup<BugCategory>
                size="sm"
                value={category}
                onChange={setCategory}
                options={categoryOptions}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-1.5">
                {t('bugReport.descriptionLabel')} *
              </label>
              <textarea
                required
                rows={4}
                maxLength={1500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t('bugReport.descriptionPlaceholder')}
                className="w-full px-3.5 py-2.5 text-sm bg-surface border border-border-strong rounded-lg text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-1.5">
                {t('bugReport.emailLabel')}
              </label>
              <input
                type="email"
                value={replyEmail}
                onChange={(e) => setReplyEmail(e.target.value)}
                placeholder={t('bugReport.emailPlaceholder')}
                className="w-full px-3.5 py-2 text-sm bg-surface border border-border-strong rounded-lg text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
              />
            </div>

            {errorMsg && (
              <p className="text-xs text-warning-text bg-warning-soft border border-warning/30 rounded-lg px-3 py-2">
                {errorMsg}
              </p>
            )}

            {showMailtoFallback && (
              <div className="p-3 rounded-lg bg-surface-muted border border-border space-y-2">
                <p className="text-xs text-text-secondary">{t('bugReport.errorFallback')}</p>
                <a
                  href={buildMailtoHref()}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-accent hover:underline"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{t('bugReport.mailtoButton')}</span>
                </a>
              </div>
            )}

            <TurnstileWidget key={widgetKey} onToken={setTurnstileToken} />

            <div className="pt-1">
              <Button
                type="submit"
                variant="primary"
                size="md"
                fullWidth
                disabled={submitting || description.trim().length < 5}
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? t('bugReport.sending') : t('bugReport.submit')}</span>
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
