import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Lightbulb, Mail, Send, X } from 'lucide-react';
import { useFeedback } from '../../context/FeedbackContext';
import { useTranslation } from '../../context/I18nContext';
import { clip, submitFeedback, TURNSTILE_SITE_KEY } from '../../utils/feedbackSubmit';
import { TurnstileWidget } from './TurnstileWidget';
import { Button, PillGroup, type PillOption } from './index';

type SuggestionCategory = 'geography' | 'regions' | 'science' | 'history' | 'other';

const RATE_LIMIT_KEY = 'anomy_last_quiz_suggestion_at';
const RATE_LIMIT_MS = 30_000;
const SUPPORT_EMAIL = 'info@anomy.be';

export const SuggestQuizModal: React.FC = () => {
  const { suggestModalOpen, suggestInitialTitle, closeSuggestQuiz } = useFeedback();
  const { lang, t } = useTranslation();

  const [category, setCategory] = useState<SuggestionCategory>('geography');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [replyEmail, setReplyEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [widgetKey, setWidgetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showMailtoFallback, setShowMailtoFallback] = useState(false);

  useEffect(() => {
    if (!suggestModalOpen) {
      setErrorMsg(null);
      setShowMailtoFallback(false);
      setSubmitted(false);
      return;
    }
    setTitle(suggestInitialTitle ?? '');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSuggestQuiz();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [suggestModalOpen, suggestInitialTitle, closeSuggestQuiz]);

  const categoryOptions: PillOption<SuggestionCategory>[] = useMemo(
    () => [
      { value: 'geography', label: t('suggestQuiz.categories.geography') },
      { value: 'regions', label: t('suggestQuiz.categories.regions') },
      { value: 'science', label: t('suggestQuiz.categories.science') },
      { value: 'history', label: t('suggestQuiz.categories.history') },
      { value: 'other', label: t('suggestQuiz.categories.other') },
    ],
    [t]
  );

  if (!suggestModalOpen) return null;

  const buildPayload = () => ({
    category,
    title: title.trim().slice(0, 140),
    details: clip(details.trim(), 1000),
    reply_email: clip(replyEmail.trim(), 254),
    lang: lang.slice(0, 10),
    page_url: window.location.href.slice(0, 2048),
  });

  const buildMailtoHref = () => {
    const p = buildPayload();
    const subject = `[Quiz Suggestion] ${p.title}`;
    const body = [
      `Category: ${p.category}`,
      `Topic: ${p.title}`,
      p.details ? `Details: ${p.details}` : null,
      '',
      `Lang: ${p.lang} | URL: ${p.page_url}`,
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
    setTitle('');
    setDetails('');
    setReplyEmail('');
    window.setTimeout(() => {
      closeSuggestQuiz();
    }, 2200);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3 || submitting) return;

    setErrorMsg(null);
    setShowMailtoFallback(false);

    // Honeypot anti-spam trap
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
          setErrorMsg(t('suggestQuiz.rateLimited', { seconds: left }));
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
    const payload = buildPayload();

    try {
      // 1. Primary: Supabase (direct anonymous INSERT, or Turnstile-verified Edge Function)
      if (await submitFeedback('quiz_suggestions', payload, turnstileToken ?? undefined)) {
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
            subject: `[Quiz Suggestion] ${payload.title}`,
            ...payload,
          }),
        });
        if (res.ok) {
          finishSuccess();
          return;
        }
      }

      // 3. Fallback: prefilled mailto:info@anomy.be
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
      aria-label={t('suggestQuiz.title')}
      onClick={closeSuggestQuiz}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl bg-surface border border-border-strong shadow-lg p-5 sm:p-6 space-y-5 animate-hint-pop"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-lg bg-accent-soft-bg border border-accent-border text-accent flex items-center justify-center shrink-0 mt-0.5">
              <Lightbulb className="w-4 h-4" />
            </span>
            <div className="text-start">
              <h2 className="text-base sm:text-lg font-bold text-text-primary leading-tight">
                {t('suggestQuiz.title')}
              </h2>
              <p className="mt-1 text-xs text-text-secondary">
                {t('suggestQuiz.subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeSuggestQuiz}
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
              {t('suggestQuiz.successTitle')}
            </h3>
            <p className="text-sm text-text-secondary">{t('suggestQuiz.successMessage')}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Hidden honeypot field */}
            <input
              type="text"
              name="company"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-2">
                {t('suggestQuiz.categoryLabel')}
              </label>
              <PillGroup<SuggestionCategory>
                size="sm"
                value={category}
                onChange={setCategory}
                options={categoryOptions}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-1.5">
                {t('suggestQuiz.topicLabel')} *
              </label>
              <input
                type="text"
                required
                maxLength={140}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t('suggestQuiz.topicPlaceholder')}
                className="w-full px-3.5 py-2 text-sm bg-surface border border-border-strong rounded-lg text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-1.5">
                {t('suggestQuiz.detailsLabel')}
              </label>
              <textarea
                rows={3}
                maxLength={1000}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={t('suggestQuiz.detailsPlaceholder')}
                className="w-full px-3.5 py-2 text-sm bg-surface border border-border-strong rounded-lg text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-1.5">
                {t('suggestQuiz.emailLabel')}
              </label>
              <input
                type="email"
                value={replyEmail}
                onChange={(e) => setReplyEmail(e.target.value)}
                placeholder={t('suggestQuiz.emailPlaceholder')}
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
                <p className="text-xs text-text-secondary">{t('suggestQuiz.errorFallback')}</p>
                <a
                  href={buildMailtoHref()}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-accent hover:underline"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{t('suggestQuiz.mailtoButton')}</span>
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
                disabled={submitting || title.trim().length < 3}
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? t('suggestQuiz.sending') : t('suggestQuiz.submit')}</span>
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
