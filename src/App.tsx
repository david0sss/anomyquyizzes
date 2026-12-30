import React, { lazy, Suspense, useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { I18nProvider } from './context/I18nContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { FeedbackProvider } from './context/FeedbackContext';
import { MainMenuScreen } from './screens/MainMenuScreen';
import { CookieBanner } from './components/ui/CookieBanner';
import { BugReportModal } from './components/ui/BugReportModal';
import { SuggestQuizModal } from './components/ui/SuggestQuizModal';
import { SignInModal } from './components/auth/SignInModal';
import {
  DEFAULT_LANGUAGE,
  detectBrowserLanguage,
  isSupportedLanguage,
} from './config/languages';
import { getSavedLanguage } from './utils/storage';
import { initAnalytics } from './utils/analytics';

const LobbyScreen = lazy(() =>
  import('./screens/LobbyScreen').then((m) => ({ default: m.LobbyScreen }))
);
const GameScreen = lazy(() =>
  import('./screens/GameScreen').then((m) => ({ default: m.GameScreen }))
);
const ResultsScreen = lazy(() =>
  import('./screens/ResultsScreen').then((m) => ({ default: m.ResultsScreen }))
);

const LiveHostSetupScreen = lazy(() =>
  import('./features/live/LiveHostSetupScreen').then((m) => ({
    default: m.LiveHostSetupScreen,
  }))
);
const LiveJoinScreen = lazy(() =>
  import('./features/live/LiveJoinScreen').then((m) => ({
    default: m.LiveJoinScreen,
  }))
);
const LiveRoomScreen = lazy(() =>
  import('./features/live/LiveRoomScreen').then((m) => ({
    default: m.LiveRoomScreen,
  }))
);
const PrivacyPolicyScreen = lazy(() =>
  import('./screens/PrivacyPolicyScreen').then((m) => ({
    default: m.PrivacyPolicyScreen,
  }))
);
const TermsOfServiceScreen = lazy(() =>
  import('./screens/TermsOfServiceScreen').then((m) => ({
    default: m.TermsOfServiceScreen,
  }))
);

const PageLoader: React.FC = () => (
  <div className="min-h-screen bg-bg flex items-center justify-center">
    <div className="w-7 h-7 rounded-full border-2 border-border-strong border-t-accent animate-spin" />
  </div>
);

/**
 * Root `/` handler:
 * Respects saved language preference, or on first visit softly redirects
 * to `/:lang/quizzes` if navigator.language matches one of the 13 non-EN languages.
 */
const RootEntry: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const saved = getSavedLanguage();
    if (saved && saved !== DEFAULT_LANGUAGE) {
      navigate(`/${saved}/quizzes`, { replace: true });
      return;
    }
    if (!saved) {
      const detected = detectBrowserLanguage();
      if (detected && detected !== DEFAULT_LANGUAGE) {
        navigate(`/${detected}/quizzes`, { replace: true });
      }
    }
  }, [navigate]);

  return <MainMenuScreen />;
};

/**
 * Validates the `/:lang` prefix so only supported non-default ISO 639-1 codes match.
 * Redirects `/en/...` to clean unprefixed URLs and unknown prefixes to `/quizzes`.
 */
const LocalizedLayout: React.FC = () => {
  const { lang } = useParams<{ lang: string }>();
  if (!lang || !isSupportedLanguage(lang) || lang === DEFAULT_LANGUAGE) {
    return <Navigate to="/quizzes" replace />;
  }
  return <Outlet />;
};

export const App: React.FC = () => {
  useEffect(() => {
    initAnalytics();
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <I18nProvider>
            <FeedbackProvider>
              <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Default English (no URL prefix) */}
                <Route path="/" element={<RootEntry />} />
                <Route path="/quizzes" element={<MainMenuScreen />} />
                <Route path="/quizzes/:testId" element={<LobbyScreen />} />
                <Route path="/quizzes/:testId/play" element={<GameScreen />} />
                <Route path="/quizzes/:testId/results" element={<ResultsScreen />} />
                <Route path="/live/host/:testId" element={<LiveHostSetupScreen />} />
                <Route path="/live/join" element={<LiveJoinScreen />} />
                <Route path="/live/join/:roomCode" element={<LiveJoinScreen />} />
                <Route path="/live/room/:roomCode" element={<LiveRoomScreen />} />
                <Route path="/privacy" element={<PrivacyPolicyScreen />} />
                <Route path="/terms" element={<TermsOfServiceScreen />} />

                {/* All 13 additional languages via /:lang/... */}
                <Route path="/:lang" element={<LocalizedLayout />}>
                  <Route index element={<Navigate to="quizzes" replace />} />
                  <Route path="quizzes" element={<MainMenuScreen />} />
                  <Route path="quizzes/:testId" element={<LobbyScreen />} />
                  <Route path="quizzes/:testId/play" element={<GameScreen />} />
                  <Route path="quizzes/:testId/results" element={<ResultsScreen />} />
                  <Route path="live/host/:testId" element={<LiveHostSetupScreen />} />
                  <Route path="live/join" element={<LiveJoinScreen />} />
                  <Route path="live/join/:roomCode" element={<LiveJoinScreen />} />
                  <Route path="live/room/:roomCode" element={<LiveRoomScreen />} />
                  <Route path="privacy" element={<PrivacyPolicyScreen />} />
                  <Route path="terms" element={<TermsOfServiceScreen />} />
                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/quizzes" replace />} />
              </Routes>
            </Suspense>
              <SignInModal />
              <BugReportModal />
              <SuggestQuizModal />
              <CookieBanner />
            </FeedbackProvider>
          </I18nProvider>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
