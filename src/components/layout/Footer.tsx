import React from 'react';
import { Bug, Compass, Cookie, FileText, Lightbulb, Mail, Shield, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../../context/I18nContext';
import { useFeedback } from '../../context/FeedbackContext';

interface FooterProps {
  testId?: string;
}

export const Footer: React.FC<FooterProps> = ({ testId }) => {
  const { t, toPath } = useTranslation();
  const { openBugReport, openSuggestQuiz, reopenCookieBanner } = useFeedback();

  return (
    <footer className="w-full border-t border-border bg-surface/70 mt-auto">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-4">
        {/* Top subtle AI-generation disclaimer + brief SEO description */}
        <div className="space-y-2 text-center text-xs text-text-muted pb-4 border-b border-border/60">
          <p className="max-w-3xl mx-auto leading-relaxed">
            {t('footer.aboutDescription')}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            <Sparkles className="w-3.5 h-3.5 text-accent shrink-0" />
            <span>{t('footer.aiDisclaimer')}</span>
            <button
              type="button"
              onClick={() => openBugReport(testId)}
              className="font-semibold text-accent hover:underline cursor-pointer"
            >
              {t('footer.reportBug')}
            </button>
          </div>
        </div>

        {/* Bottom row: Brand/Copyright (start) + Contact / Bug Report / Cookies (end) */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-secondary">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-md brand-amber-gradient text-text-inverse flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4" strokeWidth={2} />
            </span>
            <div className="text-start leading-tight">
              <span className="font-bold text-text-primary">{t('appName')}</span>
              <span className="block text-[11px] text-text-muted mt-0.5">
                {t('footer.copyright')}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-5 gap-y-2">
            <a
              href="mailto:info@anomy.be"
              className="inline-flex items-center gap-1.5 text-text-secondary hover:text-accent transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-accent" />
              <span>info@anomy.be</span>
            </a>

            <button
              type="button"
              onClick={() => openSuggestQuiz()}
              className="inline-flex items-center gap-1.5 text-text-secondary hover:text-accent transition-colors cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5 text-accent" />
              <span>{t('suggestQuiz.button')}</span>
            </button>

            <button
              type="button"
              onClick={() => openBugReport(testId)}
              className="inline-flex items-center gap-1.5 text-text-secondary hover:text-accent transition-colors cursor-pointer"
            >
              <Bug className="w-3.5 h-3.5 text-accent" />
              <span>{t('footer.reportBug')}</span>
            </button>

            <Link
              to={toPath('/privacy')}
              className="inline-flex items-center gap-1.5 text-text-muted hover:text-text-primary transition-colors"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>{t('footer.privacyPolicy')}</span>
            </Link>

            <Link
              to={toPath('/terms')}
              className="inline-flex items-center gap-1.5 text-text-muted hover:text-text-primary transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{t('footer.termsOfService')}</span>
            </Link>

            <button
              type="button"
              onClick={reopenCookieBanner}
              className="inline-flex items-center gap-1.5 text-text-muted hover:text-text-primary transition-colors cursor-pointer"
            >
              <Cookie className="w-3.5 h-3.5" />
              <span>{t('footer.cookieSettings')}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
