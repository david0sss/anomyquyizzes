import React, { useState } from 'react';
import { ArrowRight, Star } from 'lucide-react';
import { useTranslation } from '../../context/I18nContext';
import { getQuizDescription, getQuizTitle } from '../../data/tests/catalog';
import type { QuizMeta } from '../../types/quiz';
import { Card, FlagBadge } from '../ui';
import { QuizPreviewIcon } from '../map/QuizPreviewIcon';

interface QuizCardProps {
  quiz: QuizMeta;
  isFavorite: boolean;
  onToggleFavorite: (quizId: string) => void;
  onOpen: (quizId: string) => void;
  bestAccuracy?: number;
  compact?: boolean;
  disableEntranceAnim?: boolean;
}

export const QuizCard: React.FC<QuizCardProps> = ({
  quiz,
  isFavorite,
  onToggleFavorite,
  onOpen,
  bestAccuracy,
  compact = false,
  disableEntranceAnim = false,
}) => {
  const { lang, t } = useTranslation();
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const title = getQuizTitle(quiz, lang, t);
  const description = getQuizDescription(quiz, lang, t);
  const isAdmin1Procedural = Boolean(quiz.countryIso2) && !quiz.coverImage;
  const showPhoto = Boolean(quiz.coverImage) && !imgFailed;

  return (
    <Card
      interactive
      padding="none"
      onClick={() => onOpen(quiz.id)}
      className={[
        'flex flex-col justify-between overflow-hidden relative group',
        disableEntranceAnim ? '' : 'animate-card-enter',
        compact ? 'min-w-[248px] sm:min-w-0 shrink-0' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Cover Image or Procedural Country Flag Cover */}
      <div className="relative h-32 sm:h-36 w-full overflow-hidden bg-surface-muted">
        {isAdmin1Procedural ? (
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--brand-amber-deep)]/25 via-accent-soft-bg to-surface-muted flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
            <FlagBadge
              flagCode={quiz.countryIso2}
              alt={title}
              size="xl"
              className="shadow-md border-border-strong/70"
            />
          </div>
        ) : (
          <>
            <div
              className={`absolute inset-0 transition-opacity duration-300 ${
                showPhoto && imgLoaded ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <QuizPreviewIcon icon={quiz.previewIcon} />
            </div>

            {showPhoto && (
              <img
                src={quiz.coverImage}
                alt={title}
                loading="lazy"
                decoding="async"
                onLoad={() => setImgLoaded(true)}
                onError={() => setImgFailed(true)}
                className={`absolute inset-0 w-full h-full object-cover transition-all duration-300 group-hover:scale-105 ${
                  imgLoaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}
          </>
        )}

        {/* Warm espresso gradient overlay for refined readability in both themes */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#120E0B]/85 via-[#120E0B]/25 to-transparent pointer-events-none"
        />

        {/* Favorite star toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(quiz.id);
          }}
          aria-label={isFavorite ? t('menu.removeFavorite') : t('menu.addFavorite')}
          title={isFavorite ? t('menu.removeFavorite') : t('menu.addFavorite')}
          className={`absolute top-2.5 end-2.5 z-10 w-8 h-8 rounded-full flex items-center justify-center border backdrop-blur-md transition-all duration-150 cursor-pointer active:scale-90 ${
            isFavorite
              ? 'bg-[#1A1512]/90 border-[var(--brand-amber-light)]/50 text-[var(--brand-amber-light)] shadow-sm scale-105'
              : 'bg-[#1A1512]/65 border-white/20 text-white/80 hover:text-[var(--brand-amber-light)] hover:border-[var(--brand-amber-light)]/50'
          }`}
        >
          <Star
            className={`w-4 h-4 transition-transform duration-150 ${
              isFavorite ? 'fill-current scale-105' : ''
            }`}
          />
        </button>

        {/* Bottom overlay badges */}
        <div className="absolute bottom-2.5 start-3 end-3 z-10 flex items-center justify-between gap-2">
          <span className="px-2 py-0.5 rounded-pill text-[11px] font-medium bg-[#1A1512]/75 text-[#EFECE6] border border-white/15 backdrop-blur-sm">
            {t('menu.questionsCount', { count: quiz.count })}
          </span>

          {bestAccuracy !== undefined && (
            <span className="px-2 py-0.5 rounded-pill text-[11px] font-semibold bg-[var(--brand-amber)]/90 text-white shadow-sm tabular-nums">
              {t('menu.bestScore', { score: bestAccuracy })}
            </span>
          )}
        </div>
      </div>

      {/* Text body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 className="text-sm sm:text-base font-semibold text-text-primary leading-snug line-clamp-1">
            {title}
          </h3>
          {!compact && (
            <p className="mt-1.5 text-xs sm:text-sm text-text-secondary leading-relaxed line-clamp-2">
              {description}
            </p>
          )}
        </div>

        <div className="pt-2.5 border-t border-border/70 flex items-center justify-end text-xs font-semibold text-accent">
          <span className="inline-flex items-center gap-1">
            {t('menu.startQuiz')}
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Card>
  );
};
