import React, { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Compass,
  Flame,
  LayoutGrid,
  Plus,
  Search,
  Star,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../context/I18nContext';
import { useAuth } from '../context/AuthContext';
import { useFeedback } from '../context/FeedbackContext';
import { useSeo } from '../hooks/useSeo';
import {
  ALL_QUIZZES,
  getQuizDescription,
  getQuizMetaById,
  getQuizTitle,
} from '../data/tests/catalog';
import type { MechanicFilter, QuizMeta, TestCategory } from '../types/quiz';
import {
  getFavorites,
  getRecentlyPlayedQuizzes,
  getRegionalRecommendations,
  getTrendingQuizzes,
  toggleFavorite,
  type TrendingPeriod,
} from '../utils/recommendations';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { AdSlot, Button, Card, PillGroup } from '../components/ui';
import { QuizCard } from '../components/catalog/QuizCard';

const CATEGORIES: TestCategory[] = [
  'all',
  'world',
  'europe',
  'regions',
  'admin1',
  'science',
  'history',
  'culture',
  'tech',
  'general',
  'pop_culture',
  'sports',
  'brands',
  'myths',
  'higher_lower',
  'economics',
  'road_signs',
  'audio',
  'visual_geo',
  'professions',
];
const MECHANICS: MechanicFilter[] = [
  'all',
  'trivia',
  'true_false',
  'higher_lower',
  'audio',
  'visual',
  'map',
];
const PAGE_SIZE = 24;

export const MainMenuScreen: React.FC = () => {
  const { lang, t, toPath } = useTranslation();
  const { syncFavoritesToCloud } = useAuth();
  const { openSuggestQuiz } = useFeedback();
  const navigate = useNavigate();

  const [selectedCategory, setSelectedCategory] = useState<TestCategory>('all');
  const [selectedMechanic, setSelectedMechanic] = useState<MechanicFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => getFavorites());
  const [trendingPeriod, setTrendingPeriod] = useState<TrendingPeriod>('today');
  const [trendingQuizzes, setTrendingQuizzes] = useState<QuizMeta[]>([]);

  // Reset pagination when category, mechanic, or search changes
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [selectedCategory, selectedMechanic, searchQuery]);

  useSeo({
    title: t('seo.menuTitle'),
    description: t('seo.menuDescription'),
    lang,
  });

  // Load trending quizzes asynchronously (ready for future backend swap)
  useEffect(() => {
    let active = true;
    getTrendingQuizzes(trendingPeriod, 4).then((list) => {
      if (active) setTrendingQuizzes(list);
    });
    return () => {
      active = false;
    };
  }, [trendingPeriod]);

  const favoriteQuizzes = useMemo(
    () =>
      favoriteIds
        .map((id) => getQuizMetaById(id))
        .filter((q): q is QuizMeta => Boolean(q)),
    [favoriteIds]
  );

  const recentQuizzes = useMemo(() => getRecentlyPlayedQuizzes(4), []);

  const regionalQuizzes = useMemo(
    () => getRegionalRecommendations(lang, 4),
    [lang]
  );

  const filteredTests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_QUIZZES.filter((quiz) => {
      if (selectedCategory !== 'all' && quiz.category !== selectedCategory) {
        return false;
      }
      if (selectedMechanic !== 'all') {
        const quizMechanic: Exclude<MechanicFilter, 'all'> =
          quiz.mechanic ?? (quiz.isTrivia ? 'trivia' : 'map');
        if (quizMechanic !== selectedMechanic) return false;
      }
      if (!q) return true;
      const title = getQuizTitle(quiz, lang, t).toLowerCase();
      const desc = getQuizDescription(quiz, lang, t).toLowerCase();
      return title.includes(q) || desc.includes(q) || quiz.id.includes(q);
    });
  }, [selectedCategory, selectedMechanic, searchQuery, lang, t]);

  const visibleTests = useMemo(
    () => filteredTests.slice(0, visibleCount),
    [filteredTests, visibleCount]
  );
  const remainingCount = Math.max(0, filteredTests.length - visibleTests.length);

  const categoryOptions = useMemo(
    () =>
      CATEGORIES.map((cat) => ({
        value: cat,
        label: t(`categories.${cat}`),
      })),
    [t]
  );

  const mechanicOptions = useMemo(
    () =>
      MECHANICS.map((mech) => ({
        value: mech,
        label: t(`menu.mechanics.${mech}`),
      })),
    [t]
  );

  const handleToggleFavorite = (quizId: string) => {
    const next = toggleFavorite(quizId);
    setFavoriteIds(next);
    void syncFavoritesToCloud(next);
  };

  const handleOpenQuiz = (quizId: string) => {
    navigate(toPath(`/quizzes/${quizId}`));
  };

  const isFiltering =
    selectedCategory !== 'all' ||
    selectedMechanic !== 'all' ||
    searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      <Header />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 animate-page-enter space-y-10">
        {/* Hero Header + Filters & Search */}
        <section>
          <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
                {t('menu.title')}
              </h1>
              <p className="mt-2 text-sm sm:text-base text-text-secondary max-w-2xl">
                {t('menu.subtitle')}
              </p>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => openSuggestQuiz()}
              className="self-start sm:self-auto rounded-pill shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-accent" />
              <span>{t('suggestQuiz.button')}</span>
            </Button>
          </div>

          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <PillGroup<TestCategory>
                value={selectedCategory}
                onChange={setSelectedCategory}
                options={categoryOptions}
              />

              <div className="relative w-full sm:w-64 shrink-0">
                <Search className="w-4 h-4 text-text-muted absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('menu.searchPlaceholder')}
                  className="w-full ps-9 pe-8 py-2 text-sm bg-surface border border-border rounded-pill text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute end-2.5 top-1/2 -translate-y-1/2 p-0.5 text-text-muted hover:text-text-primary cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted me-1">
                {t('menu.mechanicsLabel')}:
              </span>
              <PillGroup<MechanicFilter>
                size="sm"
                variant="segmented"
                value={selectedMechanic}
                onChange={setSelectedMechanic}
                options={mechanicOptions}
              />
            </div>
          </div>
        </section>

        {/* Curated Showcase Sections (hidden when searching or filtering by category) */}
        {!isFiltering && (
          <div className="space-y-9">
            {/* 1. Favorites (only if >= 1) */}
            {favoriteQuizzes.length > 0 && (
              <section className="space-y-3.5">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-accent fill-current" />
                  <h2 className="text-base sm:text-lg font-bold text-text-primary tracking-tight">
                    {t('menu.sections.favorites')}
                  </h2>
                </div>
                <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 overflow-x-auto overflow-y-hidden scrollbar-hide pb-1 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0">
                  {favoriteQuizzes.map((quiz) => (
                    <QuizCard
                      key={`fav-${quiz.id}`}
                      quiz={quiz}
                      isFavorite
                      onToggleFavorite={handleToggleFavorite}
                      onOpen={handleOpenQuiz}
                      compact
                      disableEntranceAnim
                    />
                  ))}
                </div>
              </section>
            )}

            {/* 2. Recently Played (only if >= 1) */}
            {recentQuizzes.length > 0 && (
              <section className="space-y-3.5">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-accent" />
                  <h2 className="text-base sm:text-lg font-bold text-text-primary tracking-tight">
                    {t('menu.sections.recent')}
                  </h2>
                </div>
                <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 overflow-x-auto overflow-y-hidden scrollbar-hide pb-1 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0">
                  {recentQuizzes.map(({ quiz, bestAccuracy }) => (
                    <QuizCard
                      key={`recent-${quiz.id}`}
                      quiz={quiz}
                      isFavorite={favoriteIds.includes(quiz.id)}
                      onToggleFavorite={handleToggleFavorite}
                      onOpen={handleOpenQuiz}
                      bestAccuracy={bestAccuracy}
                      compact
                      disableEntranceAnim
                    />
                  ))}
                </div>
              </section>
            )}

            {/* 3. Trending (Today / This Week) */}
            <section className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-accent" />
                  <h2 className="text-base sm:text-lg font-bold text-text-primary tracking-tight">
                    {t('menu.sections.trending')}
                  </h2>
                </div>

                <PillGroup<TrendingPeriod>
                  variant="segmented"
                  size="sm"
                  value={trendingPeriod}
                  onChange={setTrendingPeriod}
                  options={[
                    { value: 'today', label: t('menu.trendingPeriod.today') },
                    { value: 'week', label: t('menu.trendingPeriod.week') },
                  ]}
                />
              </div>

              <div className="min-h-[240px] sm:min-h-[252px] overflow-hidden">
                <div
                  key={trendingPeriod}
                  className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 overflow-x-auto overflow-y-hidden scrollbar-hide pb-1 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0 animate-fade-in"
                >
                  {trendingQuizzes.map((quiz) => (
                    <QuizCard
                      key={`trend-${trendingPeriod}-${quiz.id}`}
                      quiz={quiz}
                      isFavorite={favoriteIds.includes(quiz.id)}
                      onToggleFavorite={handleToggleFavorite}
                      onOpen={handleOpenQuiz}
                      compact
                      disableEntranceAnim
                    />
                  ))}
                </div>
              </div>
            </section>

            {/* 4. Recommended for You (Regional) */}
            <section className="space-y-3.5">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-accent" />
                <h2 className="text-base sm:text-lg font-bold text-text-primary tracking-tight">
                  {t('menu.sections.recommended')}
                </h2>
              </div>
              <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 overflow-x-auto overflow-y-hidden scrollbar-hide pb-1 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0">
                {regionalQuizzes.map((quiz) => (
                  <QuizCard
                    key={`rec-${quiz.id}`}
                    quiz={quiz}
                    isFavorite={favoriteIds.includes(quiz.id)}
                    onToggleFavorite={handleToggleFavorite}
                    onOpen={handleOpenQuiz}
                    compact
                    disableEntranceAnim
                  />
                ))}
              </div>
            </section>

            {/* Catalog Ad Slot (CLS-safe) */}
            <AdSlot placement="catalog" />
          </div>
        )}

        {/* 5. All Quizzes Grid */}
        <section className="space-y-4">
          {!isFiltering && (
            <div className="flex items-center gap-2">
              <LayoutGrid className="w-4 h-4 text-accent" />
              <h2 className="text-base sm:text-lg font-bold text-text-primary tracking-tight">
                {t('menu.sections.all')}
              </h2>
            </div>
          )}

          {filteredTests.length === 0 ? (
            <Card muted className="text-center py-12 space-y-4">
              <p className="text-text-secondary text-sm">
                {searchQuery ? t('menu.noSearchResults') : t('menu.emptyCategory')}
              </p>
              {searchQuery.trim() && (
                <div>
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => openSuggestQuiz(searchQuery.trim())}
                  >
                    <Plus className="w-4 h-4 text-accent" />
                    <span>{t('suggestQuiz.suggestThis')}</span>
                  </Button>
                </div>
              )}
            </Card>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {visibleTests.map((quiz) => (
                  <QuizCard
                    key={quiz.id}
                    quiz={quiz}
                    isFavorite={favoriteIds.includes(quiz.id)}
                    onToggleFavorite={handleToggleFavorite}
                    onOpen={handleOpenQuiz}
                  />
                ))}
              </div>

              {remainingCount > 0 && (
                <div className="flex justify-center pt-2">
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  >
                    {t('menu.showMore', { count: remainingCount })}
                  </Button>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
};
