import React from 'react';
import { ArrowLeft, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Button, Card } from '../components/ui';
import { useTranslation } from '../context/I18nContext';
import { useSeo } from '../hooks/useSeo';

export const TermsOfServiceScreen: React.FC = () => {
  const navigate = useNavigate();
  const { lang, t, toPath } = useTranslation();
  const isRu = lang === 'ru';

  useSeo({
    lang,
    title: isRu
      ? 'Условия использования | AnomyQuizzes'
      : 'Terms of Service | AnomyQuizzes',
    description: isRu
      ? 'Условия использования интерактивной платформы тестов по географии и картам AnomyQuizzes.'
      : 'Terms of Service for using AnomyQuizzes interactive geography, map, and science quizzes.',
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
              <FileText className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-text-primary">
                {t('footer.termsOfService')}
              </h1>
              <p className="text-xs text-text-muted mt-1">
                {isRu ? 'Последнее обновление: 2026' : 'Last updated: 2026'}
              </p>
            </div>
          </div>

          {isRu ? (
            <div className="space-y-5 text-sm text-text-secondary leading-relaxed">
              <section className="space-y-2">
                <h2 className="text-base font-semibold text-text-primary">
                  1. Использование сервиса
                </h2>
                <p>
                  <strong>AnomyQuizzes</strong> предоставляется бесплатно для образовательных и
                  развлекательных целей. Используя сайт, вы соглашаетесь соблюдать настоящие
                  условия и не предпринимать попыток нарушить работу сервиса, рассылать спам или
                  вмешиваться в игровые комнаты других пользователей.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-semibold text-text-primary">
                  2. Контент, карты и ИИ-генерация
                </h2>
                <p>
                  Значительная часть тестов, переводов и схем подготовлена с использованием
                  открытых наборов данных (включая Natural Earth Public Domain) и инструментов ИИ.
                  Сервис предоставляется «как есть» без гарантии абсолютной географической или
                  научной точности. Если вы заметили ошибку, вы можете сообщить о ней через форму
                  обратной связи.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-semibold text-text-primary">
                  3. Мультиплеер (Live-комнаты)
                </h2>
                <p>
                  При участии в Live-комнатах запрещено использовать оскорбительные никнеймы или
                  автоматизированные скрипты для подмены результатов. Мы оставляем за собой право
                  ограничивать доступ при злоупотреблениях.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-semibold text-text-primary">
                  4. Реклама и сторонние ссылки
                </h2>
                <p>
                  На сайте могут отображаться рекламные объявления Google AdSense и ссылки на
                  сторонние ресурсы. Мы не несём ответственности за содержание и политики сторонних
                  сайтов.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-semibold text-text-primary">5. Контакты</h2>
                <p>
                  Если у вас есть вопросы по условиям использования, свяжитесь с нами по адресу{' '}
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
                <h2 className="text-base font-semibold text-text-primary">
                  1. Use of the Service
                </h2>
                <p>
                  <strong>AnomyQuizzes</strong> is provided free of charge for educational and
                  entertainment purposes. By using this site, you agree not to abuse the service,
                  automate spam submissions, or disrupt live multiplayer rooms.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-semibold text-text-primary">
                  2. Content, Maps &amp; AI Assistance
                </h2>
                <p>
                  Most quizzes, regional boundaries, and translations are built using public-domain
                  datasets (including Natural Earth) and AI-assisted generation. All content is
                  provided &ldquo;as is&rdquo; without warranty of absolute geographic or scientific
                  accuracy. If you spot an error, please report it via the feedback form.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-semibold text-text-primary">
                  3. Live Multiplayer Rooms
                </h2>
                <p>
                  When joining Live Rooms, please choose respectful nicknames and play fairly
                  without tampering with network requests. We reserve the right to restrict abusive
                  traffic.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-semibold text-text-primary">
                  4. Advertising &amp; Third-Party Links
                </h2>
                <p>
                  AnomyQuizzes may display advertisements via Google AdSense and link to external
                  resources. We are not responsible for the content or privacy practices of
                  third-party websites.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-semibold text-text-primary">5. Contact</h2>
                <p>
                  Questions about these terms? Reach us at{' '}
                  <a href="mailto:info@anomy.be" className="text-accent hover:underline font-medium">
                    info@anomy.be
                  </a>
                  .
                </p>
              </section>
            </div>
          )}
        </Card>
      </main>

      <Footer />
    </div>
  );
};
