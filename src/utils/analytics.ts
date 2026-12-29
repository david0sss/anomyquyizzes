import { getCookieConsent } from './storage';

export type AnalyticsEventName =
  | 'quiz_started'
  | 'quiz_completed'
  | 'mode_selected'
  | 'language_changed'
  | 'theme_toggled';

export type AnalyticsPayload = Record<string, string | number | boolean | undefined>;

let analyticsInitialized = false;

/**
 * Initializes analytics SDKs ONLY when the user has granted full ('all') cookie consent.
 * Plug in Google Analytics 4 / Plausible / PostHog initialization inside this function.
 */
export function initAnalytics(): void {
  if (analyticsInitialized) return;
  if (getCookieConsent() !== 'all') return;

  analyticsInitialized = true;
  // Ready for GA4 / Plausible / PostHog script injection or init call
}

/**
 * GDPR-ready event tracking wrapper.
 * Silently no-ops unless the user has accepted 'all' cookies.
 */
export function trackEvent(
  eventName: AnalyticsEventName,
  payload: AnalyticsPayload = {}
): void {
  if (getCookieConsent() !== 'all') return;
  if (!analyticsInitialized) {
    initAnalytics();
  }

  // Forward to connected analytics provider (e.g. window.gtag / window.plausible / window.posthog)
  const win = window as unknown as {
    gtag?: (cmd: string, event: string, params?: AnalyticsPayload) => void;
    plausible?: (event: string, options?: { props?: AnalyticsPayload }) => void;
  };

  if (typeof win.gtag === 'function') {
    win.gtag('event', eventName, payload);
  }
  if (typeof win.plausible === 'function') {
    win.plausible(eventName, { props: payload });
  }
}
