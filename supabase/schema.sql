-- ============================================================================
-- AnomyQuizzes — Supabase Database Schema
-- Run this script in Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. User Profiles (synced with Google OAuth / Magic Link)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  avatar_url text,
  favorites jsonb not null default '[]'::jsonb,
  best_scores jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Auto-create profile row on new user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      split_part(coalesce(new.email, 'Player'), '@', 1)
    ),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- 2. Live Multiplayer Rooms (optional persistence & room code validation)
create table if not exists public.game_rooms (
  code text primary key,
  test_id text not null,
  host_id uuid references auth.users (id) on delete set null,
  status text not null default 'lobby' check (status in ('lobby', 'playing', 'finished')),
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.game_rooms enable row level security;

-- Anyone with a 6-digit PIN can read room metadata to join
create policy "Anyone can read game rooms by code"
  on public.game_rooms for select
  using (true);

-- Any user (signed-in or guest host) can create a room
create policy "Anyone can create game rooms"
  on public.game_rooms for insert
  with check (true);

-- Room status updates
create policy "Anyone can update active game rooms"
  on public.game_rooms for update
  using (true);

create index if not exists idx_game_rooms_created_at on public.game_rooms (created_at desc);

-- 3. Anonymous Bug Reports (no sign-in required; private to project admins)
create table if not exists public.bug_reports (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('map', 'translation', 'ui', 'other')),
  description text not null,
  reply_email text,
  page_url text,
  test_id text,
  lang text,
  theme text,
  viewport text,
  user_agent text,
  created_at timestamptz not null default now()
);

alter table public.bug_reports enable row level security;

create policy "Allow anonymous insert"
  on public.bug_reports for insert
  to anon, authenticated
  with check (true);

create index if not exists idx_bug_reports_created_at on public.bug_reports (created_at desc);

-- 4. Anonymous Quiz Suggestions (no sign-in required; private to project admins)
create table if not exists public.quiz_suggestions (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('geography', 'regions', 'science', 'history', 'other')),
  title text not null,
  details text,
  reply_email text,
  lang text,
  page_url text,
  created_at timestamptz not null default now()
);

alter table public.quiz_suggestions enable row level security;

create policy "Allow anonymous insert"
  on public.quiz_suggestions for insert
  to anon, authenticated
  with check (true);

create index if not exists idx_quiz_suggestions_created_at on public.quiz_suggestions (created_at desc);

-- ============================================================================
-- 5. SECURITY HARDENING (idempotent — safe to re-run; supersedes permissive policies above)
-- ============================================================================

-- 5.1 game_rooms: host signing key (ECDSA P-256 public JWK) lets players verify host-only events.
alter table public.game_rooms add column if not exists host_key text;

drop policy if exists "Anyone can read game rooms by code" on public.game_rooms;
drop policy if exists "Anyone can create game rooms" on public.game_rooms;
drop policy if exists "Anyone can update active game rooms" on public.game_rooms;
drop policy if exists "Read game rooms" on public.game_rooms;
drop policy if exists "Create game rooms" on public.game_rooms;
drop policy if exists "Host updates own game room" on public.game_rooms;

-- Players need to look a room up by PIN to join.
create policy "Read game rooms"
  on public.game_rooms for select
  to anon, authenticated
  using (true);

-- Strictly validated creation (guests may host; host_id must be NULL or the caller's own id).
create policy "Create game rooms"
  on public.game_rooms for insert
  to anon, authenticated
  with check (
    code ~ '^[0-9]{6}$'
    and status = 'lobby'
    and char_length(test_id) between 1 and 64
    and pg_column_size(settings) < 2048
    and host_key is not null
    and char_length(host_key) between 50 and 600
    and (host_id is null or host_id = (select auth.uid()))
  );

-- Only the authenticated host can change room status; nobody can ever delete rows.
create policy "Host updates own game room"
  on public.game_rooms for update
  to authenticated
  using (host_id is not null and host_id = (select auth.uid()))
  with check (host_id = (select auth.uid()) and status in ('lobby', 'playing', 'finished'));

revoke all on public.game_rooms from anon, authenticated;
grant select on public.game_rooms to anon, authenticated;
grant insert (code, test_id, host_id, status, settings, host_key) on public.game_rooms to anon, authenticated;
grant update (status) on public.game_rooms to authenticated;

-- 5.2 bug_reports / quiz_suggestions: INSERT-only for the public, no SELECT/UPDATE/DELETE.
drop policy if exists "Allow anonymous insert" on public.bug_reports;
create policy "Allow anonymous insert"
  on public.bug_reports for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow anonymous insert" on public.quiz_suggestions;
create policy "Allow anonymous insert"
  on public.quiz_suggestions for insert
  to anon, authenticated
  with check (true);

revoke all on public.bug_reports from anon, authenticated;
revoke all on public.quiz_suggestions from anon, authenticated;
grant insert on public.bug_reports to anon, authenticated;
grant insert on public.quiz_suggestions to anon, authenticated;

-- 5.3 Length / format CHECK constraints (NOT VALID = enforced for all new rows, old rows untouched).
do $$
declare
  c record;
begin
  for c in
    select * from (values
      ('bug_reports',      'bug_reports_description_len',  'char_length(description) between 5 and 2000'),
      ('bug_reports',      'bug_reports_email_fmt',        'reply_email is null or (char_length(reply_email) <= 254 and reply_email ~* ''^[^@\s]+@[^@\s]+\.[^@\s]+$'')'),
      ('bug_reports',      'bug_reports_page_url_len',     'page_url is null or char_length(page_url) <= 2048'),
      ('bug_reports',      'bug_reports_test_id_len',      'test_id is null or char_length(test_id) <= 64'),
      ('bug_reports',      'bug_reports_lang_len',         'lang is null or char_length(lang) <= 10'),
      ('bug_reports',      'bug_reports_theme_values',     'theme is null or theme in (''light'', ''dark'')'),
      ('bug_reports',      'bug_reports_viewport_len',     'viewport is null or char_length(viewport) <= 32'),
      ('bug_reports',      'bug_reports_ua_len',           'user_agent is null or char_length(user_agent) <= 512'),
      ('quiz_suggestions', 'quiz_suggestions_title_len',   'char_length(title) between 3 and 140'),
      ('quiz_suggestions', 'quiz_suggestions_details_len', 'details is null or char_length(details) <= 1000'),
      ('quiz_suggestions', 'quiz_suggestions_email_fmt',   'reply_email is null or (char_length(reply_email) <= 254 and reply_email ~* ''^[^@\s]+@[^@\s]+\.[^@\s]+$'')'),
      ('quiz_suggestions', 'quiz_suggestions_lang_len',    'lang is null or char_length(lang) <= 10'),
      ('quiz_suggestions', 'quiz_suggestions_url_len',     'page_url is null or char_length(page_url) <= 2048'),
      ('profiles',         'profiles_display_name_len',    'char_length(display_name) <= 80'),
      ('profiles',         'profiles_avatar_https',        'avatar_url is null or (char_length(avatar_url) <= 2048 and avatar_url ~ ''^https://'')'),
      ('profiles',         'profiles_favorites_size',      'pg_column_size(favorites) < 20000'),
      ('profiles',         'profiles_scores_size',         'pg_column_size(best_scores) < 60000'),
      ('game_rooms',       'game_rooms_code_fmt',          'code ~ ''^[0-9]{6}$'''),
      ('game_rooms',       'game_rooms_test_id_len',       'char_length(test_id) between 1 and 64'),
      ('game_rooms',       'game_rooms_settings_size',     'pg_column_size(settings) < 2048'),
      ('game_rooms',       'game_rooms_host_key_len',      'host_key is null or char_length(host_key) <= 600')
    ) as t(tbl, cname, expr)
  loop
    if not exists (
      select 1 from pg_constraint
      where conname = c.cname and conrelid = format('public.%I', c.tbl)::regclass
    ) then
      execute format('alter table public.%I add constraint %I check (%s) not valid', c.tbl, c.cname, c.expr);
    end if;
  end loop;
end $$;

-- Category CHECKs already exist inline (map|translation|ui|other, geography|regions|science|history|other).
