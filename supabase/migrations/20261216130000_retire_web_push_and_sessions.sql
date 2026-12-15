-- MED-31 / MED-74 (D46): the legacy web app is retired, and with it everything only it used.
-- Checked live on 15 Dec before writing this: `sessions` and `push_subscriptions` held no rows,
-- no constraint, view or rule depends on either, and the only cron job called the
-- `send-reminders` Edge Function, which existed solely to send web push. The new app's reminders
-- are local notifications scheduled on the phone (MED-43), so nothing replaces them here.

select cron.unschedule('send-meditation-reminders');

drop table public.push_subscriptions;
drop table public.sessions;
