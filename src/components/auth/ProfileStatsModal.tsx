import React from 'react';
import { Award, Star, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from '../../context/I18nContext';
import { getQuizMetaById, getQuizTitle } from '../../data/tests/catalog';

interface ProfileStatsModalProps {
  open: boolean;
  onClose: () => void;
}

export const ProfileStatsModal: React.FC<ProfileStatsModalProps> = ({ open, onClose }) => {
  const { profile } = useAuth();
  const { lang, t, toPath } = useTranslation();
  const navigate = useNavigate();

  if (!open || !profile) return null;

  const scoreEntries = Object.entries(profile.bestScores)
    .map(([quizId, score]) => ({
      quizId,
      score,
      meta: getQuizMetaById(quizId),
    }))
    .filter((item) => Boolean(item.meta))
    .sort((a, b) => b.score - a.score);

  const avgScore =
    scoreEntries.length > 0
      ? Math.round(
          scoreEntries.reduce((sum, item) => sum + item.score, 0) / scoreEntries.length
        )
      : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('auth.myStats')}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-page-enter"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl bg-surface border border-border-strong shadow-lg p-6 space-y-5 animate-hint-pop"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.displayName}
                className="w-10 h-10 rounded-full object-cover border border-border"
              />
            ) : (
              <span className="w-10 h-10 rounded-full bg-accent-soft-bg text-accent border border-accent-border flex items-center justify-center font-bold">
                {profile.displayName.charAt(0).toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <h2 className="text-base font-bold text-text-primary truncate">
                {profile.displayName}
              </h2>
              <p className="text-xs text-text-muted">{t('auth.myStats')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-md text-text-muted hover:text-text-primary hover:bg-surface-muted transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="p-3 rounded-lg bg-surface-muted/70 border border-border">
            <span className="block text-[11px] text-text-muted">{t('auth.statsCompleted')}</span>
            <span className="mt-0.5 block text-lg font-bold text-text-primary tabular-nums">
              {scoreEntries.length}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-surface-muted/70 border border-border">
            <span className="block text-[11px] text-text-muted">{t('auth.statsAvg')}</span>
            <span className="mt-0.5 block text-lg font-bold text-text-primary tabular-nums">
              {avgScore}%
            </span>
          </div>
          <div className="p-3 rounded-lg bg-surface-muted/70 border border-border">
            <span className="inline-flex items-center gap-1 text-[11px] text-text-muted">
              <Star className="w-3 h-3 text-accent" />
              {t('menu.sections.favorites')}
            </span>
            <span className="mt-0.5 block text-lg font-bold text-text-primary tabular-nums">
              {profile.favorites.length}
            </span>
          </div>
        </div>

        <div className="max-h-56 overflow-y-auto divide-y divide-border rounded-lg border border-border">
          {scoreEntries.length === 0 ? (
            <div className="p-6 text-center text-xs text-text-muted">
              {t('auth.noStatsYet')}
            </div>
          ) : (
            scoreEntries.map(({ quizId, score, meta }) => (
              <button
                key={quizId}
                type="button"
                onClick={() => {
                  onClose();
                  navigate(toPath(`/quizzes/${quizId}`));
                }}
                className="w-full px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-surface-muted/60 transition-colors cursor-pointer"
              >
                <span className="text-sm font-medium text-text-primary truncate">
                  {meta ? getQuizTitle(meta, lang, t) : quizId}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-accent tabular-nums">
                  <Award className="w-3.5 h-3.5" />
                  {score}%
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
