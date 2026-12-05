-- MED-26: extend `profiles` (created 5 Dec, decision D13) with onboarding answers and
-- reminder settings, replacing the web app's browser-only localStorage copies.
-- Existing columns, the sign-up trigger and the owner-only RLS policies are unchanged;
-- every new column is nullable or has a default, so the trigger keeps working.

alter table public.profiles
  -- Main answer to "What brings you here?" (MED-34); drives "Picked for you".
  add column persona text
    check (persona in ('student', 'work', 'anxiety', 'stress', 'relax')),
  -- Every answer picked, including the main one.
  add column goals text[] not null default '{}'
    check (goals <@ array['student', 'work', 'anxiety', 'stress', 'relax']),
  add column onboarding_completed_at timestamptz,
  add column reminder_enabled boolean not null default false,
  -- Local wall-clock time; the phone schedules the notification (MED-43).
  add column reminder_time time,
  -- IANA name from the phone, e.g. America/Toronto.
  add column timezone text check (char_length(timezone) <= 64),
  add constraint profiles_reminder_time_when_enabled
    check (not reminder_enabled or reminder_time is not null);
