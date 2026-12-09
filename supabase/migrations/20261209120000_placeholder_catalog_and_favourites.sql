-- D35: the app reads its catalog from the database now, before any track is recorded.
--
-- 1. `tracks.audio_key` becomes nullable. A track can exist — be browsed, favourited, listened
--    to with the stand-in audio, counted in stats — before its recording does. Null means "not
--    recorded yet"; the pipeline fills it in when the file is uploaded (MED-29).
-- 2. `themes.kind` separates the five meditation themes from the sleep sounds (design §2, Sleep
--    tab), so Explore and the Sleep tab each list only their own.
-- 3. `favourites`: one row per (person, track) — MED-39.
--
-- All additive: one constraint relaxed, one column with a default, one new table.

alter table public.tracks
  alter column audio_key drop not null;

comment on column public.tracks.audio_key is
  'Object key in audio storage (MED-29). Null until the track has been recorded.';

alter table public.themes
  add column kind text not null default 'meditation'
    check (kind in ('meditation', 'sleep'));

create table public.favourites (
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  track_id    uuid not null references public.tracks (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, track_id)
);

-- The Library lists a person's favourites newest first.
create index favourites_user_id_created_at_idx on public.favourites (user_id, created_at desc);
create index favourites_track_id_idx on public.favourites (track_id);

alter table public.favourites enable row level security;

create policy "Users read their own favourites"
  on public.favourites for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users add their own favourites"
  on public.favourites for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users remove their own favourites"
  on public.favourites for delete
  to authenticated
  using ((select auth.uid()) = user_id);
