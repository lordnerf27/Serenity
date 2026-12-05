-- One-off: copy the legacy web app's listens (`sessions`) into `plays`.
-- Run when the web app stops writing to `sessions` (MED-74). Safe to run again:
-- rows already copied are skipped.
-- Column names come from the web app's src/hooks/useProgress.js; check them against
-- the real table before running.

insert into public.plays (
  user_id,
  started_at,
  updated_at,
  last_position_seconds,
  seconds_listened,
  completed_at,
  mood_before,
  mood_after,
  legacy_session_id,
  legacy_title
)
select
  s.user_id,
  s.completed_at - make_interval(secs => coalesce(s.duration_seconds, 0)),
  s.completed_at,
  coalesce(s.duration_seconds, 0),
  coalesce(s.duration_seconds, 0),
  s.completed_at,
  case when s.mood_before between 1 and 5 then s.mood_before end,
  case when s.mood_after between 1 and 5 then s.mood_after end,
  s.id::text,
  coalesce(nullif(s.session_title, ''), 'Meditation')
from public.sessions s
where s.user_id is not null
  and s.completed_at is not null
on conflict (legacy_session_id) do nothing;
