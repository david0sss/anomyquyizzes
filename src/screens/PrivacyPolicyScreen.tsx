import React from 'react';
import { ArrowLeft, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Button, Card } from '../components/ui';
import { useTranslation } from '../context/I18nContext';
import { useFeedback } from '../context/FeedbackContext';
import { useSeo } from '../hooks/useSeo';

export const PrivacyPolicyScreen: React.FC = () => {
  const navigate = useNavigate();
  const { lang, t, toPath } = useTranslation();
  const { reopenCookieBanner } = useFeedback();
  const isRu = lang === 'ru';

  useSeo({
    lang,
    title: isRu
      ? 'Политика конфиденциальности | AnomyQuizzes'
      : 'Privacy Policy | AnomyQuizzes',
    description: isRu
      ? 'Политика конфиденциальности AnomyQuizzes: использование файлов cookie, Google AdSense, Cloudflare Turnstile и авторизации Supabase.'
      : 'AnomyQuizzes Privacy Policy: how we handle cookies, Google AdSense, Cloudflare Turnstile, local storage, and optional account sign-in.',
  });

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      <Header />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 animate-page-enter">
        <div className="mb-5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(toPath('/quizzes'))}
            className="-ms-3"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{t('footer.backToQuizzes')}</span>
          </Button>
        </div>

        <Card padding="lg" className="space-y-6 text-start">
          <div className="flex items-start gap-3 border-b border-border pb-4">
            <span className="w-10 h-10 rounded-lg bg-accent-soft-bg border border-accent-border text-accent flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-text-primary">
                {t('footer.privacyPolicy')}
              </h1>
              <p className="text-xs text-text-muted mt-1">
                {isRu ? 'Последнее обновление: 2026' : 'Last updated: 2026'}
              </p>
            </div>
          </div>

          {isRu ? (
            <div className="space-y-5 text-sm text-text-secondary leading-relaxed">
              <section className="space-y-2">
                <h2 className="text-base font-semibold text-text-primary">1. Общие положения</h2>
                <p>
                  <strong>AnomyQuizzes</strong> — это бесплатная интерактивная веб-платформа для
                  прохождения тестов по картам мира, регионам, флагам, столицам и научным схемам. Мы
                  уважаем вашу приватность и собираем только минимальный объём данных, необходимый
                  для работы сервиса.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-semibold text-text-primary">
                  2. Файлы Cookie и локальное хранилище
                </h2>
                <p>
                  Для запоминания выбранного языка, темы оформления (светлая/тёмная), настроек
                  таймера, избранных тестов и ваших последних результатов используются необходимые
                  файлы cookie и <code>localStorage</code> в браузере. Вы можете изменить настройки
                  согласия на cookie в любой момент.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-semibold text-text-primary">
                  3. Реклама и Google AdSense
                </h2>
                <p>
                  На сайте используется сервис <strong>Google AdSense</strong> для показа рекламы.
                  Сторонние поставщики, включая Google, используют файлы cookie для показа
                  объявлений на основе ваших предыдущих посещений этого и других сайтов.
                </p>
                <p>
                  Использование рекламных cookie Google позволяет компании Google и её партнёрам
                  показывать объявления на основе посещения вами наших и других сайтов в интернете.
                  Вы можете отключить персонализированную рекламу в{' '}
                  <a
                    href="https://adssettings.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent hover:underline font-medium"
                  >
                    Настройках рекламы Google
                  </a>{' '}
                  или узнать больше в{' '}
                  <a
                    href="https://policies.google.com/technologies/ads"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent hover:underline font-medium"
                  >
                    Политике Google в отношении рекламы
                  </a>
                  .
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-semibold text-text-primary">
                  4. Авторизация, обратная связь и защита от ботов
                </h2>
                <p>
                  Вход в аккаунт (через Google OAuth или Magic Link на базе Supabase Auth) является
                  необязательным и используется только для синхронизации избранного и лучших
                  результатов. Формы «Сообщить об ошибке» и «Предложить тест» защищены от спама с
                  помощью <strong>Cloudflare Turnstile</strong>.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-semibold text-text-primary">5. Контакты</h2>
                <p>
                  По любым вопросам, связанным с конфиденциальностью или удалением данных аккаунта,
                  пишите на{' '}
                  <a href="mailto:info@anomy.be" className="text-accent hover:underline font-medium">
                    info@anomy.be
                  </a>
                  .
                </p>
              </section>
            </div>
          ) : (
            <div className="space-y-5 text-sm text-text-secondary leading-relaxed">
              <section className="space-y-2">
                <h2 className="text-base font-semibold text-text-primary">1. Overview</h2>
                <p>
                  <strong>AnomyQuizzes</strong> is a free interactive web platform for geography
                  map quizzes, country regions, capitals, flag drawing, and science diagrams. We
                  respect your privacy and collect only the minimal data required to operate the
                  service.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-semibold text-text-primary">
                  2. Cookies &amp; Local Storage
                </h2>
                <p>
                  We use essential cookies and browser <code>localStorage</code> to save your
                  language preference, light/dark theme, timer settings, favorite quizzes, and
                  recent scores. You can update your cookie preferences at any time.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-semibold text-text-primary">
                  3. Advertising &amp; Google AdSense
                </h2>
                <p>
                  This website uses <strong>Google AdSense</strong> to display advertisements.
                  Third-party vendors, including Google, use cookies to serve ads based on a
                  user&apos;s prior visits to this website or other websites.
                </p>
                <p>
                  Google&apos;s use of advertising cookies enables it and its partners to serve ads
                  to you based on your visit to AnomyQuizzes and/or other sites on the Internet.
                  You may opt out of personalized advertising by visiting{' '}
                  <a
                    href="https://adssettings.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent hover:underline font-medium"
                  >
                    Google Ads Settings
                  </a>
                  , or learn more at{' '}
                  <a
                    href="https://policies.google.com/technologies/ads"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent hover:underline font-medium"
                  >
                    Google Advertising Policies
                  </a>
                  .
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-semibold text-text-primary">
                  4. Optional Sign-In, Feedback &amp; Bot Protection
                </h2>
                <p>
                  Signing in (via Google OAuth or Email Magic Link powered by Supabase Auth) is
                  optional and is used solely to sync your favorites and best quiz scores. Our
                  &ldquo;Report a bug&rdquo; and &ldquo;Suggest a quiz&rdquo; forms are protected
                  against automated spam using <strong>Cloudflare Turnstile</strong>.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-semibold text-text-primary">5. Contact</h2>
                <p>
                  For any privacy inquiries or account data deletion requests, contact us at{' '}
                  <a href="mailto:info@anomy.be" className="text-accent hover:underline font-medium">
                    info@anomy.be
                  </a>
                  .
                </p>
              </section>
            </div>
          )}

          <div className="pt-4 border-t border-border flex flex-wrap gap-3">
            <Button variant="secondary" size="sm" onClick={reopenCookieBanner}>
              {t('footer.cookieSettings')}
            </Button>
          </div>
        </Card>
      </main>

      <Footer />
    </div>
  );
};
