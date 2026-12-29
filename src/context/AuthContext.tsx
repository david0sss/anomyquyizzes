import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  getFavorites,
  getRecentEntries,
  mergeCloudProgress,
} from '../utils/recommendations';

export interface UserProfile {
  id: string;
  displayName: string;
  avatarUrl: string | null;
  favorites: string[];
  bestScores: Record<string, number>;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isConfigured: boolean;
  authModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  signInWithGoogle: () => Promise<{ error?: string }>;
  signInWithEmail: (email: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  syncFavoritesToCloud: (favorites: string[]) => Promise<void>;
  syncBestScoreToCloud: (quizId: string, accuracy: number) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function extractUserMeta(user: User): { displayName: string; avatarUrl: string | null } {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const name =
    (typeof meta.full_name === 'string' && meta.full_name) ||
    (typeof meta.name === 'string' && meta.name) ||
    (user.email ? user.email.split('@')[0] : 'Player');
  const avatar =
    (typeof meta.avatar_url === 'string' && meta.avatar_url) ||
    (typeof meta.picture === 'string' && meta.picture) ||
    null;
  return { displayName: name, avatarUrl: avatar };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const loadAndSyncProfile = useCallback(async (authUser: User) => {
    if (!supabase) return;
    const { displayName, avatarUrl } = extractUserMeta(authUser);

    const { data, error } = await supabase
      .from('profiles')
      .select('id, display_name, avatar_url, favorites, best_scores')
      .eq('id', authUser.id)
      .maybeSingle();

    const localFavs = getFavorites();
    const localRecent = getRecentEntries();
    const localBest: Record<string, number> = {};
    for (const item of localRecent) {
      if (item.bestAccuracy !== undefined) {
        localBest[item.quizId] = item.bestAccuracy;
      }
    }

    const cloudFavs = Array.isArray(data?.favorites)
      ? (data.favorites as string[])
      : [];
    const cloudBest =
      data?.best_scores && typeof data.best_scores === 'object'
        ? (data.best_scores as Record<string, number>)
        : {};

    // Merge local guest progress with cloud profile (union favorites, max best scores)
    const mergedFavs = Array.from(new Set([...cloudFavs, ...localFavs]));
    const mergedBest: Record<string, number> = { ...cloudBest };
    for (const [qid, score] of Object.entries(localBest)) {
      mergedBest[qid] = Math.max(mergedBest[qid] ?? 0, score);
    }

    mergeCloudProgress(mergedFavs, mergedBest);

    const nextProfile: UserProfile = {
      id: authUser.id,
      displayName: (data?.display_name as string) || displayName,
      avatarUrl: (data?.avatar_url as string | null) ?? avatarUrl,
      favorites: mergedFavs,
      bestScores: mergedBest,
    };
    setProfile(nextProfile);

    // Upsert merged profile back to Supabase if table exists
    if (!error) {
      await supabase.from('profiles').upsert({
        id: authUser.id,
        display_name: nextProfile.displayName,
        avatar_url: nextProfile.avatarUrl,
        favorites: mergedFavs,
        best_scores: mergedBest,
        updated_at: new Date().toISOString(),
      });
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const sessionUser = data.session?.user ?? null;
      setUser(sessionUser);
      if (sessionUser) {
        void loadAndSyncProfile(sessionUser);
      }
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        void loadAndSyncProfile(nextUser);
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [loadAndSyncProfile]);

  const openAuthModal = useCallback(() => setAuthModalOpen(true), []);
  const closeAuthModal = useCallback(() => setAuthModalOpen(false), []);

  const signInWithGoogle = useCallback(async () => {
    if (!supabase) return { error: 'SUPABASE_NOT_CONFIGURED' };
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.href,
      },
    });
    return error ? { error: error.message } : {};
  }, []);

  const signInWithEmail = useCallback(async (email: string) => {
    if (!supabase) return { error: 'SUPABASE_NOT_CONFIGURED' };
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: window.location.href,
      },
    });
    return error ? { error: error.message } : {};
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }, []);

  const syncFavoritesToCloud = useCallback(
    async (favorites: string[]) => {
      if (!supabase || !user) return;
      setProfile((prev) => (prev ? { ...prev, favorites } : prev));
      await supabase
        .from('profiles')
        .update({ favorites, updated_at: new Date().toISOString() })
        .eq('id', user.id);
    },
    [user]
  );

  const syncBestScoreToCloud = useCallback(
    async (quizId: string, accuracy: number) => {
      if (!supabase || !user) return;
      setProfile((prev) => {
        if (!prev) return prev;
        const nextBest = {
          ...prev.bestScores,
          [quizId]: Math.max(prev.bestScores[quizId] ?? 0, accuracy),
        };
        void supabase
          ?.from('profiles')
          .update({ best_scores: nextBest, updated_at: new Date().toISOString() })
          .eq('id', user.id);
        return { ...prev, bestScores: nextBest };
      });
    },
    [user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      isConfigured: isSupabaseConfigured,
      authModalOpen,
      openAuthModal,
      closeAuthModal,
      signInWithGoogle,
      signInWithEmail,
      signOut,
      syncFavoritesToCloud,
      syncBestScoreToCloud,
    }),
    [
      user,
      profile,
      loading,
      authModalOpen,
      openAuthModal,
      closeAuthModal,
      signInWithGoogle,
      signInWithEmail,
      signOut,
      syncFavoritesToCloud,
      syncBestScoreToCloud,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
