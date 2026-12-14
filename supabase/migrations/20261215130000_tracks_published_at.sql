-- When each track went live, for Home's "New this week" row (design §2).
--
-- `created_at` cannot answer that: a track can be added unpublished and switched on later, and the
-- placeholder rows (D35) will be filled with real recordings in place. So the moment a track
-- becomes published is stamped here, by the database, whichever way it happens.

alter table public.tracks add column published_at timestamptz;

-- Tracks already live count from when they were added.
update public.tracks set published_at = created_at where published;

create function public.tg_stamp_published_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.published and (tg_op = 'INSERT' or not old.published) then
    new.published_at = coalesce(new.published_at, now());
  elsif not new.published then
    new.published_at = null;
  end if;
  return new;
end;
$$;

create trigger tracks_stamp_published_at
  before insert or update of published on public.tracks
  for each row execute function public.tg_stamp_published_at();
