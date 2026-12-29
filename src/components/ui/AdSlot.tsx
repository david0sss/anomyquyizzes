import React from 'react';
import { useTranslation } from '../../context/I18nContext';
import { getCookieConsent } from '../../utils/storage';

/** Global switch to enable/disable all ad slots in one place. */
export const ADS_ENABLED = true;

export type AdPlacement = 'catalog' | 'lobby' | 'results';

export interface AdSlotProps {
  placement: AdPlacement;
  className?: string;
}

/**
 * CLS-safe, minimal ad banner container.
 * Uses fixed min-height to prevent layout shifts and respects anomy_cookie_consent.
 * Ready to drop in Google AdSense, Ezoic, or native partner cards.
 */
export const AdSlot: React.FC<AdSlotProps> = ({ placement, className = '' }) => {
  const { t } = useTranslation();

  if (!ADS_ENABLED) return null;

  const consent = getCookieConsent();
  const personalized = consent === 'all';

  return (
    <div
      data-ad-placement={placement}
      data-ad-personalized={String(personalized)}
      aria-label={t('ads.label')}
      className={[
        'w-full min-h-[100px] sm:min-h-[90px] rounded-xl border border-dashed border-border-strong/70',
        'bg-surface-muted/45 flex flex-col items-center justify-center px-4 py-3 text-center',
        'transition-colors duration-200',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="text-[10px] font-semibold uppercase tracking-widest text-text-muted">
        {t('ads.label')}
      </span>
      <p className="mt-1 text-xs text-text-muted/85 max-w-md">
        {t('ads.placeholder')}
      </p>
    </div>
  );
};
