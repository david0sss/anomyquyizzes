import React, { useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { TURNSTILE_SITE_KEY } from '../../utils/feedbackSubmit';

interface TurnstileApi {
  render: (
    el: HTMLElement,
    opts: {
      sitekey: string;
      theme: 'light' | 'dark';
      callback: (token: string) => void;
      'expired-callback': () => void;
      'error-callback': () => void;
    }
  ) => string;
  remove: (id: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let scriptPromise: Promise<void> | null = null;

function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      const s = document.createElement('script');
      s.src = SCRIPT_SRC;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        scriptPromise = null;
        reject(new Error('turnstile load failed'));
      };
      document.head.appendChild(s);
    });
  }
  return scriptPromise;
}

interface Props {
  onToken: (token: string | null) => void;
}

/** Optional Cloudflare Turnstile widget. Renders nothing when VITE_TURNSTILE_SITE_KEY is unset. */
export const TurnstileWidget: React.FC<Props> = ({ onToken }) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const { theme } = useTheme();

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !hostRef.current) return;
    let widgetId: string | null = null;
    let cancelled = false;

    loadTurnstile()
      .then(() => {
        if (cancelled || !hostRef.current || !window.turnstile) return;
        widgetId = window.turnstile.render(hostRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: theme === 'dark' ? 'dark' : 'light',
          callback: (token) => onToken(token),
          'expired-callback': () => onToken(null),
          'error-callback': () => onToken(null),
        });
      })
      .catch(() => onToken(null));

    return () => {
      cancelled = true;
      if (widgetId && window.turnstile) window.turnstile.remove(widgetId);
    };
  }, [theme, onToken]);

  if (!TURNSTILE_SITE_KEY) return null;
  return <div ref={hostRef} className="flex justify-center min-h-[65px]" dir="ltr" />;
};
