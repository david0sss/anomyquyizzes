import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

interface FeedbackContextValue {
  bugModalOpen: boolean;
  bugContextTestId: string | null;
  openBugReport: (testId?: string) => void;
  closeBugReport: () => void;
  suggestModalOpen: boolean;
  suggestInitialTitle: string;
  openSuggestQuiz: (initialTitle?: string) => void;
  closeSuggestQuiz: () => void;
  cookieBannerForced: boolean;
  reopenCookieBanner: () => void;
  dismissCookieBanner: () => void;
}

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export const FeedbackProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [bugModalOpen, setBugModalOpen] = useState(false);
  const [bugContextTestId, setBugContextTestId] = useState<string | null>(null);
  const [suggestModalOpen, setSuggestModalOpen] = useState(false);
  const [suggestInitialTitle, setSuggestInitialTitle] = useState('');
  const [cookieBannerForced, setCookieBannerForced] = useState(false);

  const openBugReport = useCallback((testId?: string) => {
    setBugContextTestId(testId ?? null);
    setBugModalOpen(true);
  }, []);

  const closeBugReport = useCallback(() => {
    setBugModalOpen(false);
  }, []);

  const openSuggestQuiz = useCallback((initialTitle?: string) => {
    setSuggestInitialTitle(initialTitle ?? '');
    setSuggestModalOpen(true);
  }, []);

  const closeSuggestQuiz = useCallback(() => {
    setSuggestModalOpen(false);
  }, []);

  const reopenCookieBanner = useCallback(() => {
    setCookieBannerForced(true);
  }, []);

  const dismissCookieBanner = useCallback(() => {
    setCookieBannerForced(false);
  }, []);

  const value = useMemo<FeedbackContextValue>(
    () => ({
      bugModalOpen,
      bugContextTestId,
      openBugReport,
      closeBugReport,
      suggestModalOpen,
      suggestInitialTitle,
      openSuggestQuiz,
      closeSuggestQuiz,
      cookieBannerForced,
      reopenCookieBanner,
      dismissCookieBanner,
    }),
    [
      bugModalOpen,
      bugContextTestId,
      openBugReport,
      closeBugReport,
      suggestModalOpen,
      suggestInitialTitle,
      openSuggestQuiz,
      closeSuggestQuiz,
      cookieBannerForced,
      reopenCookieBanner,
      dismissCookieBanner,
    ]
  );

  return (
    <FeedbackContext.Provider value={value}>{children}</FeedbackContext.Provider>
  );
};

export function useFeedback(): FeedbackContextValue {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    throw new Error('useFeedback must be used within FeedbackProvider');
  }
  return ctx;
}
