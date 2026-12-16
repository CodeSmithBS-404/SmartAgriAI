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

-- ---------------------------------------------------------------------
-- 3. Farm Khata — Season Expense & Harvest Ledger (public.farm_khata_entries)
-- ---------------------------------------------------------------------
create table if not exists public.farm_khata_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  type text not null check (type in ('expense', 'sale')),
  crop text not null,
  category text,
  amount numeric not null default 0,
  quantity numeric,
  quantity_unit text default 'qtl',
  rate_per_unit numeric,
  note text,
  entry_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.farm_khata_entries
  add column if not exists category text;
alter table public.farm_khata_entries
  add column if not exists quantity numeric;
alter table public.farm_khata_entries
  add column if not exists quantity_unit text default 'qtl';
alter table public.farm_khata_entries
  add column if not exists rate_per_unit numeric;
alter table public.farm_khata_entries
  add column if not exists note text;
alter table public.farm_khata_entries
  add column if not exists entry_date date not null default current_date;
alter table public.farm_khata_entries
  add column if not exists updated_at timestamptz not null default now();

create index if not exists farm_khata_user_date_idx
  on public.farm_khata_entries (user_id, entry_date desc, created_at desc);

grant select, insert, update, delete on table public.farm_khata_entries to authenticated;

alter table public.farm_khata_entries enable row level security;

drop policy if exists "farm_khata_select_own" on public.farm_khata_entries;
create policy "farm_khata_select_own"
  on public.farm_khata_entries for select
  using (auth.uid() = user_id);

drop policy if exists "farm_khata_insert_own" on public.farm_khata_entries;
create policy "farm_khata_insert_own"
  on public.farm_khata_entries for insert
  with check (auth.uid() = user_id);

drop policy if exists "farm_khata_update_own" on public.farm_khata_entries;
create policy "farm_khata_update_own"
  on public.farm_khata_entries for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "farm_khata_delete_own" on public.farm_khata_entries;
create policy "farm_khata_delete_own"
  on public.farm_khata_entries for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- 4. Farmer Profiles (public.profiles)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  farm_name text not null default 'My Farm',
  farm_location text not null default 'Siliguri',
  preferred_language text not null default 'en' check (preferred_language in ('en', 'hi', 'bn')),
  acreage numeric not null default 2.0,
  primary_crop text not null default 'Wheat',
  crop_stage text not null default 'Vegetative',
  soil_type text not null default 'Alluvial Loam',
  avatar_url text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists full_name text not null default '';
alter table public.profiles
  add column if not exists farm_name text not null default 'My Farm';
alter table public.profiles
  add column if not exists farm_location text not null default 'Siliguri';
alter table public.profiles
  add column if not exists preferred_language text not null default 'en';
alter table public.profiles
  add column if not exists acreage numeric not null default 2.0;
alter table public.profiles
  add column if not exists primary_crop text not null default 'Wheat';
alter table public.profiles
  add column if not exists crop_stage text not null default 'Vegetative';
alter table public.profiles
  add column if not exists soil_type text not null default 'Alluvial Loam';
alter table public.profiles
  add column if not exists avatar_url text;
alter table public.profiles
  add column if not exists phone text;
alter table public.profiles
  add column if not exists created_at timestamptz not null default now();
alter table public.profiles
  add column if not exists updated_at timestamptz not null default now();

grant select, insert, update, delete on table public.profiles to authenticated;

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own"
  on public.profiles for delete
  using (auth.uid() = id);

-- ---------------------------------------------------------------------
-- 5. Legacy / Flat AI Agronomist Chat Messages (public.chat_messages)
-- ---------------------------------------------------------------------
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  context_tag text,
  created_at timestamptz not null default now()
);

alter table public.chat_messages
  add column if not exists context_tag text;
alter table public.chat_messages
  add column if not exists created_at timestamptz not null default now();

create index if not exists chat_messages_user_created_idx
  on public.chat_messages (user_id, created_at asc);

grant select, insert, update, delete on table public.chat_messages to authenticated;

alter table public.chat_messages enable row level security;

drop policy if exists "chat_messages_select_own" on public.chat_messages;
create policy "chat_messages_select_own"
  on public.chat_messages for select
  using (auth.uid() = user_id);

drop policy if exists "chat_messages_insert_own" on public.chat_messages;
create policy "chat_messages_insert_own"
  on public.chat_messages for insert
  with check (auth.uid() = user_id);

drop policy if exists "chat_messages_update_own" on public.chat_messages;
create policy "chat_messages_update_own"
  on public.chat_messages for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "chat_messages_delete_own" on public.chat_messages;
create policy "chat_messages_delete_own"
  on public.chat_messages for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- 6. Explicit Privilege Hardening (Allow authenticated, revoke anon)
-- ---------------------------------------------------------------------
grant usage on schema public to authenticated;

revoke all on table public.profiles from anon;
revoke all on table public.chat_sessions from anon;
revoke all on table public.chat_messages from anon;
revoke all on table public.scan_history from anon;
revoke all on table public.farm_khata_entries from anon;
