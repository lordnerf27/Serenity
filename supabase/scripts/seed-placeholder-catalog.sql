-- Placeholder catalog (D35): the five meditation themes with ten tracks each, named
-- "Track 1" to "Track 10", and eight sleep sounds named "Sleep sound 1" to "Sleep sound 8".
-- No track has a recording (audio_key is null), so the app plays its labelled stand-in (D25).
--
-- Re-runnable: themes match on slug and tracks on (theme, slug), and a re-run updates them in
-- place. That is also how the real tracks arrive later — by updating these rows (title, slug,
-- description, audio_key) rather than replacing them, so listening history and favourites
-- recorded against the placeholders stay attached. `plays.track_id` restricts deletes for the
-- same reason.
--
-- One statement, so it applies all or nothing (the CLI runs a single statement per call).
--
-- Run with: npx supabase db query --remote="$SUPABASE_DB_URL" --yes -f supabase/scripts/seed-placeholder-catalog.sql

with seeded_themes as (
  insert into public.themes (slug, title, subtitle, persona, kind, sort_order, published)
  values
    ('stress-relief', 'Stress Relief', 'Let the pressure out at the end of a long day.', 'stress', 'meditation', 1, true),
    ('study-mode', 'Study Mode', 'Settle in before a long session.', 'student', 'meditation', 2, true),
    ('work-mode', 'Work Mode', 'Start, switch off, and get through the middle.', 'work', 'meditation', 3, true),
    ('anxiety-ease', 'Anxiety Ease', 'For racing hearts and busy heads.', 'anxiety', 'meditation', 4, true),
    ('calm-mind', 'Calm Mind & Weekend Reset', 'Slow mornings and quiet evenings.', 'relax', 'meditation', 5, true),
    ('sleep-sounds', 'Sleep sounds', 'Loops to fall asleep to.', null, 'sleep', 6, true)
  on conflict (slug) do update set
    title = excluded.title,
    subtitle = excluded.subtitle,
    persona = excluded.persona,
    kind = excluded.kind,
    sort_order = excluded.sort_order,
    published = excluded.published
  returning id, kind
),
placeholder_tracks as (
  -- Ten per meditation theme. The lengths are the planned spread from the Stress Relief scripts
  -- (3 to 20 minutes), so the length filter and stats have something real to work on.
  select
    seeded_themes.id as theme_id,
    'track-' || n as slug,
    'Track ' || n as title,
    (array[3, 5, 5, 7, 8, 10, 10, 12, 15, 20])[n] * 60 as duration_seconds,
    n as sort_order
  from seeded_themes
  cross join generate_series(1, 10) as n
  where seeded_themes.kind = 'meditation'
  union all
  -- Eight sleep sounds. They loop, so their length is the loop's rather than a listening time;
  -- ten minutes stands in until the real loops exist (MED-62).
  select
    seeded_themes.id,
    'sleep-sound-' || n,
    'Sleep sound ' || n,
    600,
    n
  from seeded_themes
  cross join generate_series(1, 8) as n
  where seeded_themes.kind = 'sleep'
)
insert into public.tracks
  (theme_id, slug, title, duration_seconds, audio_key, sort_order, published, premium)
-- The first track in each theme is the free-forever one (D22): the shortest, in a meditation theme.
select theme_id, slug, title, duration_seconds, null, sort_order, true, sort_order <> 1
from placeholder_tracks
on conflict (theme_id, slug) do update set
  title = excluded.title,
  duration_seconds = excluded.duration_seconds,
  sort_order = excluded.sort_order,
  published = excluded.published,
  premium = excluded.premium;
