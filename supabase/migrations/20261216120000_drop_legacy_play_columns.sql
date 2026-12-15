-- MED-31 cleanup: the legacy web app's listens were never copied into `plays` (its `sessions`
-- table held no rows when checked on 15 Dec), so the columns and the rule that let a play exist
-- without a track are dropped, and every play now has to name its track.

alter table public.plays drop constraint plays_track_or_legacy;
alter table public.plays drop column legacy_session_id;
alter table public.plays drop column legacy_title;
alter table public.plays alter column track_id set not null;
