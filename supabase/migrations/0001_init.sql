-- Sidequest's two tables. Run this once in the Supabase SQL editor.
-- The rules behind it are in docs/designs/ARCHITECTURE.md.

create table public.decks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  time_minutes integer not null check (time_minutes in (60, 240, 480)),
  result text not null default 'none'
    check (result in ('none', 'gemini', 'prepared')),
  reason text check (reason in ('failed', 'person_limit', 'app_limit')),
  used_gemini boolean not null default false,
  model text,
  duration_ms integer,
  input_tokens integer,
  output_tokens integer
);

create table public.quests (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  -- Empty for the two-minute quest.
  deck_id uuid references public.decks (id) on delete cascade,
  type text not null check (
    type in ('seed', 'expedition', 'rediscovery', 'connection', 'wildcard')
  ),
  title text not null check (char_length(title) between 1 and 60),
  instructions text not null check (char_length(instructions) between 1 and 240),
  minutes integer not null check (minutes between 2 and 480),
  cost text not null check (char_length(cost) between 1 and 60),
  first_step text not null check (char_length(first_step) between 1 and 120),
  source text not null check (source in ('gemini', 'prepared')),
  state text not null default 'face_down'
    check (state in ('face_down', 'revealed', 'saved', 'done')),
  swapped boolean not null default false,
  memory text check (char_length(memory) <= 500),
  done_at timestamptz,
  -- One card of each type per deck.
  unique (deck_id, type),
  -- Only a finished quest has a finish date.
  check ((state = 'done') = (done_at is not null))
);

create index decks_owner_newest on public.decks (owner_id, created_at desc);
create index decks_gemini_today on public.decks (created_at) where used_gemini;
create index quests_owner_state on public.quests (owner_id, state);

-- Row-level security: people reach only their own rows.
alter table public.decks enable row level security;
alter table public.quests enable row level security;

create policy "People read their own decks" on public.decks
  for select to authenticated
  using ((select auth.uid()) = owner_id);

create policy "People read their own quests" on public.quests
  for select to authenticated
  using ((select auth.uid()) = owner_id);

create policy "People change their own quests" on public.quests
  for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

-- Access for each role. Start from nothing, so defaults don't matter.
revoke all on public.decks, public.quests from anon, authenticated, service_role;

grant select on public.decks, public.quests to authenticated;
grant update (
  title, instructions, minutes, cost, first_step,
  source, state, swapped, memory, done_at
) on public.quests to authenticated;

-- The server, with the secret key.
grant select, insert, update on public.decks to service_role;
grant select, insert on public.quests to service_role;
