-- =====================================================================
-- SmartAgri AI — Unified Idempotent Storage Schema & RLS Policies
-- Safe to run / re-run in Supabase Dashboard -> SQL Editor -> Run
-- Covers:
--   1. public.chat_sessions  (Agri Copilot Multi-Session Chat History)
--   2. public.scan_history   (Leaf Scanner Cloudinary + Diagnosis History)
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Agri Copilot Chat Sessions (public.chat_sessions)
-- ---------------------------------------------------------------------
create table if not exists public.chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null default 'New Chat',
  language text not null default 'en' check (language in ('en', 'hi', 'bn')),
  pinned boolean not null default false,
  messages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.chat_sessions
  add column if not exists title text not null default 'New Chat';
alter table public.chat_sessions
  add column if not exists language text not null default 'en';
alter table public.chat_sessions
  add column if not exists pinned boolean not null default false;
alter table public.chat_sessions
  add column if not exists messages jsonb not null default '[]'::jsonb;
alter table public.chat_sessions
  add column if not exists created_at timestamptz not null default now();
alter table public.chat_sessions
  add column if not exists updated_at timestamptz not null default now();

create index if not exists chat_sessions_user_updated_idx
  on public.chat_sessions (user_id, updated_at desc);

grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.chat_sessions to authenticated;

alter table public.chat_sessions enable row level security;

drop policy if exists "chat_sessions_select_own" on public.chat_sessions;
create policy "chat_sessions_select_own"
  on public.chat_sessions for select
  using (auth.uid() = user_id);

drop policy if exists "chat_sessions_insert_own" on public.chat_sessions;
create policy "chat_sessions_insert_own"
  on public.chat_sessions for insert
  with check (auth.uid() = user_id);

drop policy if exists "chat_sessions_update_own" on public.chat_sessions;
create policy "chat_sessions_update_own"
  on public.chat_sessions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "chat_sessions_delete_own" on public.chat_sessions;
create policy "chat_sessions_delete_own"
  on public.chat_sessions for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- 2. Leaf Scanner History & Cloudinary Records (public.scan_history)
-- ---------------------------------------------------------------------
create table if not exists public.scan_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text,
  crop_name text not null,
  affected_part text default 'leaf',
  disease_detected text not null,
  confidence numeric not null default 0,
  severity text not null default 'Moderate',
  is_healthy boolean not null default false,
  summary text not null default '',
  symptoms jsonb not null default '[]'::jsonb,
  treatment_plan jsonb not null default '{}'::jsonb,
  image_data_url text not null default '',
  thumbnail_url text not null default '',
  cloudinary_public_id text,
  clarity_status text,
  pinned boolean not null default false,
  language text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.scan_history
  add column if not exists title text;
alter table public.scan_history
  add column if not exists affected_part text default 'leaf';
alter table public.scan_history
  add column if not exists thumbnail_url text not null default '';
alter table public.scan_history
  add column if not exists cloudinary_public_id text;
alter table public.scan_history
  add column if not exists clarity_status text;
alter table public.scan_history
  add column if not exists pinned boolean not null default false;
alter table public.scan_history
  add column if not exists language text not null default 'en';
alter table public.scan_history
  add column if not exists updated_at timestamptz not null default now();

create index if not exists scan_history_user_created_idx
  on public.scan_history (user_id, created_at desc);

create index if not exists scan_history_user_updated_idx
  on public.scan_history (user_id, updated_at desc);

grant select, insert, update, delete on table public.scan_history to authenticated;

alter table public.scan_history enable row level security;

drop policy if exists "scan_history_select_own" on public.scan_history;
create policy "scan_history_select_own"
  on public.scan_history for select
  using (auth.uid() = user_id);

drop policy if exists "scan_history_insert_own" on public.scan_history;
create policy "scan_history_insert_own"
  on public.scan_history for insert
  with check (auth.uid() = user_id);

drop policy if exists "scan_history_update_own" on public.scan_history;
create policy "scan_history_update_own"
  on public.scan_history for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "scan_history_delete_own" on public.scan_history;
create policy "scan_history_delete_own"
  on public.scan_history for delete
  using (auth.uid() = user_id);
