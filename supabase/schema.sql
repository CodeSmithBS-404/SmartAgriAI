-- ============================================================
-- AgriSmart AI — Production Supabase Schema & RLS Policies
-- Paste this script into Supabase Dashboard -> SQL Editor -> Run
-- ============================================================

-- 1. Profiles Table (1 row per user)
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
  updated_at timestamptz not null default now()
);

-- 2. Leaf Disease Scan History Table
create table if not exists public.scan_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  crop_name text not null,
  disease_detected text not null,
  confidence integer not null check (confidence >= 0 and confidence <= 100),
  severity text not null check (severity in ('Low', 'Moderate', 'Critical')),
  is_healthy boolean not null default false,
  summary text not null default '',
  symptoms jsonb not null default '[]'::jsonb,
  treatment_plan jsonb not null default '{}'::jsonb,
  image_data_url text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists scan_history_user_created_idx
  on public.scan_history (user_id, created_at desc);

-- 3. AI Agronomist Chat Messages Table
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  context_tag text,
  created_at timestamptz not null default now()
);

create index if not exists chat_messages_user_created_idx
  on public.chat_messages (user_id, created_at asc);

-- 4. Grant schema & table privileges to authenticated role
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.profiles to authenticated;
grant select, insert, update, delete on table public.scan_history to authenticated;
grant select, insert, update, delete on table public.chat_messages to authenticated;

-- 5. Enable Row Level Security (RLS) on all tables
alter table public.profiles enable row level security;
alter table public.scan_history enable row level security;
alter table public.chat_messages enable row level security;

-- 5. RLS Policies for profiles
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

-- 6. RLS Policies for scan_history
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

-- 7. RLS Policies for chat_messages
drop policy if exists "chat_messages_select_own" on public.chat_messages;
create policy "chat_messages_select_own"
  on public.chat_messages for select
  using (auth.uid() = user_id);

drop policy if exists "chat_messages_insert_own" on public.chat_messages;
create policy "chat_messages_insert_own"
  on public.chat_messages for insert
  with check (auth.uid() = user_id);

drop policy if exists "chat_messages_delete_own" on public.chat_messages;
create policy "chat_messages_delete_own"
  on public.chat_messages for delete
  using (auth.uid() = user_id);

-- 8. Auto-create profile row on new user registration
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, farm_location, preferred_language)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'farm_location', ''),
    'en'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 9. Multi-Session AI Agronomist Chat History Table
create table if not exists public.chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null default 'New Chat',
  language text not null default 'en' check (language in ('en', 'hi', 'bn')),
  messages jsonb not null default '[]'::jsonb,
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.chat_sessions
  add column if not exists pinned boolean not null default false;

create index if not exists chat_sessions_user_updated_idx
  on public.chat_sessions (user_id, updated_at desc);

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
