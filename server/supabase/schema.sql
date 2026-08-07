-- Terra Guardians — session history schema
-- Run this once in the Supabase SQL editor (Project → SQL Editor → New query).

create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  room_id text not null,
  country text,
  session_won boolean not null default false,
  finished_at timestamptz not null default now()
);

create table if not exists team_results (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id) on delete cascade,
  team_id text not null,
  team_name text,
  team_total integer not null,
  member_count integer not null,
  team_ranking_score integer not null,
  easy_points integer not null default 0,
  medium_points integer not null default 0,
  hard_points integer not null default 0
);

create table if not exists player_results (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id) on delete cascade,
  nickname text not null,
  avatar_id text,
  team_id text,
  score integer not null,
  easy_points integer not null default 0,
  medium_points integer not null default 0,
  hard_points integer not null default 0
);

-- Idempotent for databases where these tables already existed before the
-- easy/medium/hard point breakdown was added — re-running this script upgrades
-- an existing deployment in place.
alter table team_results add column if not exists easy_points integer not null default 0;
alter table team_results add column if not exists medium_points integer not null default 0;
alter table team_results add column if not exists hard_points integer not null default 0;
alter table player_results add column if not exists easy_points integer not null default 0;
alter table player_results add column if not exists medium_points integer not null default 0;
alter table player_results add column if not exists hard_points integer not null default 0;

create index if not exists team_results_session_id_idx on team_results(session_id);
create index if not exists player_results_session_id_idx on player_results(session_id);

create table if not exists teams (
  id text primary key,
  name text not null,
  color text not null,
  created_at timestamptz not null default now()
);

-- Real guard against concurrent duplicate-name creates (app-level check-then-insert
-- can't be atomic across requests/instances).
create unique index if not exists teams_name_lower_idx on teams (lower(name));

-- Seed rows so existing behavior isn't a regression on first deploy.
insert into teams (id, name, color) values
  ('pango', 'Team Pango', '#00e5ff'),
  ('matua', 'Team Matua', '#ff2657'),
  ('mainfreigth', 'Team Mainfreight', '#39ff88'),
  ('wraith', 'Team Wraith', '#7d8aa8')
on conflict (id) do nothing;

-- Server writes go through the service_role key (server/.env), which bypasses
-- Row Level Security entirely — RLS below only matters if these tables are
-- ever queried with the anon/public key (e.g. from the client).
alter table sessions enable row level security;
alter table team_results enable row level security;
alter table player_results enable row level security;
alter table teams enable row level security;
