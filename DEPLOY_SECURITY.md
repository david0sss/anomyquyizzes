# DEPLOY_SECURITY.md — продакшн-деплой AnomyQuizzes (Docker + Nginx + Cloudflare Tunnel)

## 1. Переменные окружения (`.env`, не коммитить)

| Переменная | Назначение | Секрет? |
|---|---|---|
| `VITE_SUPABASE_URL` | URL проекта Supabase | нет (публичная) |
| `VITE_SUPABASE_ANON_KEY` | **только** anon/publishable ключ | нет (публичная, защищена RLS) |
| `VITE_TURNSTILE_SITE_KEY` | site key Cloudflare Turnstile (необязательно) | нет |
| `VITE_WEB3FORMS_KEY` | запасная отправка репортов (необязательно) | нет |
| `TUNNEL_TOKEN` | токен Cloudflare Tunnel (читает только docker-compose) | **да** |

`VITE_*` вшиваются в публичный JS-бандл. `service_role`-ключ во фронтенде/`.env` **никогда** не используется; он живёт только внутри Supabase Edge Function.

Если меняется проект Supabase — обновите два хоста `*.supabase.co` в `Content-Security-Policy` в [nginx.conf](nginx.conf).

## 2. Supabase

1. SQL Editor → выполнить [supabase/schema.sql](supabase/schema.sql) (секция 5 «Security hardening» идемпотентна: RLS, INSERT-only для `bug_reports`/`quiz_suggestions`, CHECK-ограничения длины, подписанные комнаты). На боевом проекте `bkrvgphyzjxsjitnbwjc` она уже применена.
2. Auth → URL Configuration: `Site URL` и `Redirect URLs` = ваш продакшн-домен (и только он).
3. Turnstile (по желанию, рекомендуется):
   - Cloudflare Dashboard → Turnstile → создать виджет для домена → `site key` в `VITE_TURNSTILE_SITE_KEY`.
   - Supabase → Edge Functions → Secrets: `TURNSTILE_SECRET_KEY=<secret key>`, `ALLOWED_ORIGIN=https://ваш-домен`.
   - Функция `submit-feedback` ([код](supabase/functions/submit-feedback/index.ts)) уже задеплоена; она проверяет токен на сервере и пишет в БД через service role.
   - После включения Turnstile закройте прямой анонимный INSERT, иначе боты обойдут капчу через REST:
     ```sql
     drop policy "Allow anonymous insert" on public.bug_reports;
     drop policy "Allow anonymous insert" on public.quiz_suggestions;
     ```
4. Auth → Providers → Email: включите *Leaked password protection*, если будете использовать пароли (сейчас — только Google/Magic Link).

## 3. Cloudflare

- **Zero Trust → Networks → Tunnels**: создать туннель, Public Hostname `ваш-домен` → `http://web:8080`. Токен → `TUNNEL_TOKEN`.
- **DNS**: запись создаётся туннелем автоматически (Proxied). Порты на сервере наружу не открывать.
- **SSL/TLS**: режим *Full (strict)*, *Always Use HTTPS*, *Min TLS 1.2*, включить HSTS.
- **Security → Bots → Bot Fight Mode**: включить.
- **Security → WAF → Managed rules**: включить Cloudflare Managed + OWASP Core.
- **Security → WAF → Rate limiting rules** (примеры):
  - `/*` — 300 запросов / 1 мин на IP → Block 10 мин;
  - `/live/*` — 60 запросов / 1 мин на IP → Managed Challenge.
- **Turnstile**: см. п. 2.3.

## 4. Запуск и обновление контейнера

```bash
cp .env.example .env            # заполнить значения
docker compose --profile tunnel up -d --build     # web + cloudflared
# только web (за собственным reverse-proxy):  docker compose up -d --build

docker compose ps               # оба сервиса healthy
docker compose logs -f web

# обновление
git pull && docker compose --profile tunnel up -d --build
docker image prune -f
```

Контейнер: non-root (uid 101), `read_only`, `cap_drop: ALL`, `no-new-privileges`, лимиты 0.5 CPU / 256 МБ, внутренняя сеть `internal: true` (у `web` нет выхода в интернет и нет опубликованных портов).

## 5. Проверка после деплоя

```bash
curl -sI https://ваш-домен/quizzes | grep -iE "content-security|x-frame|x-content-type|referrer|permissions|server"
```
Ожидается: CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`; версия nginx в `Server` не светится.

## 6. Известные ограничения Live-комнат

Supabase Broadcast не передаёт личность отправителя, поэтому:
- Хост-события (`start/next/reveal/finish/restart`) подписаны ECDSA-ключом хоста (публичный ключ в `game_rooms.host_key`, не изменяем) + защита от повторов по `seq` — подделать их нельзя.
- Ответы игроков валидируются (типы, диапазон 0–1000, `questionIndex`, один ответ за раунд), очки в режимах «клик/ввод» пересчитывает хост по своим часам. Но режим «ввод текста»/«рисование» проверяется на клиенте игрока — нечестный игрок теоретически может завысить свой результат. Для турниров с призами нужен серверный арбитр (Edge Function) — это следующий шаг.
