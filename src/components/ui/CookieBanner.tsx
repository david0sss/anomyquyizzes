import React, { useEffect, useState } from 'react';
import { Cookie } from 'lucide-react';
import { useTranslation } from '../../context/I18nContext';
import { useFeedback } from '../../context/FeedbackContext';
import {
  getCookieConsent,
  saveCookieConsent,
  type CookieConsent,
} from '../../utils/storage';
import { initAnalytics } from '../../utils/analytics';
import { Button } from './Button';

export const CookieBanner: React.FC = () => {
  const { t } = useTranslation();
  const { cookieBannerForced, dismissCookieBanner } = useFeedback();
  const [visible, setVisible] = useState<boolean>(() => getCookieConsent() === null);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (cookieBannerForced) {
      setClosing(false);
      setVisible(true);
    }
  }, [cookieBannerForced]);

  if (!visible) return null;

  const handleChoice = (choice: CookieConsent) => {
    saveCookieConsent(choice);
    if (choice === 'all') {
      initAnalytics();
    }
    setClosing(true);
    window.setTimeout(() => {
      setVisible(false);
      dismissCookieBanner();
    }, 220);
  };

  return (
    <aside
      role="dialog"
      aria-label={t('cookies.title')}
      className={`fixed bottom-4 start-4 end-4 sm:start-auto sm:end-5 sm:bottom-5 z-50 sm:max-w-md ${
        closing ? 'animate-slide-down' : 'animate-slide-up'
      }`}
    >
      <div className="bg-surface-elevated backdrop-blur-md border border-border-strong rounded-xl shadow-lg p-4 sm:p-5 space-y-3.5">
        <div className="flex items-start gap-3">
          <span className="w-8 h-8 rounded-lg bg-accent-soft-bg border border-accent-border text-accent flex items-center justify-center shrink-0 mt-0.5">
            <Cookie className="w-4 h-4" />
          </span>
          <div className="space-y-1 text-start">
            <h2 className="text-sm font-semibold text-text-primary leading-tight">
              {t('cookies.title')}
            </h2>
            <p className="text-xs text-text-secondary leading-relaxed">
              {t('cookies.description')}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-0.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleChoice('essential')}
          >
            {t('cookies.essentialOnly')}
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => handleChoice('all')}
          >
            {t('cookies.acceptAll')}
          </Button>
        </div>
      </div>
    </aside>
  );
};
