-- MED-27: one row per listen. Powers resume, history, streaks and stats.
-- Listens from the legacy web app's `sessions` table are copied in at cutover by
-- supabase/scripts/copy-legacy-sessions-to-plays.sql; those rows have no track.

create table public.plays (
  id                     uuid primary key default gen_random_uuid(),
  user_id                uuid not null default auth.uid() references auth.users (id) on delete cascade,
  track_id               uuid references public.tracks (id) on delete restrict,
  started_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),
  last_position_seconds  integer not null default 0 check (last_position_seconds >= 0),
  seconds_listened       integer not null default 0 check (seconds_listened >= 0),
  completed_at           timestamptz,
  mood_before            smallint check (mood_before between 1 and 5),
  mood_after             smallint check (mood_after between 1 and 5),
  legacy_session_id      text unique,
  legacy_title           text,
  constraint plays_track_or_legacy check (
    track_id is not null or (legacy_session_id is not null and legacy_title is not null)
  )
);

-- History and stats: a user's listens, newest first.
create index plays_user_id_started_at_idx on public.plays (user_id, started_at desc);
-- Resume and per-track progress: a user's latest listen of a track.
create index plays_user_id_track_id_updated_at_idx on public.plays (user_id, track_id, updated_at desc);
create index plays_track_id_idx on public.plays (track_id);

create trigger plays_set_updated_at
  before update on public.plays
  for each row execute function public.tg_set_updated_at();

alter table public.plays enable row level security;

create policy "Users read their own plays"
  on public.plays for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users add their own plays"
  on public.plays for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users update their own plays"
  on public.plays for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
