-- MED-25: catalog tables. Content lives in the database, not in app code.
-- Rows are written by the audio pipeline's manifest using the service role;
-- the app only reads published rows.

create function public.tg_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.themes (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title       text not null,
  subtitle    text,
  -- Onboarding answer this theme is recommended for (MED-34).
  persona     text check (persona in ('student', 'work', 'anxiety', 'stress', 'relax')),
  cover_key   text,
  sort_order  integer not null default 0,
  published   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.tracks (
  id                uuid primary key default gen_random_uuid(),
  -- Restrict: unpublish a theme instead of deleting it, so listening history keeps its tracks.
  theme_id          uuid not null references public.themes (id) on delete restrict,
  slug              text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title             text not null,
  description       text,
  duration_seconds  integer not null check (duration_seconds > 0),
  -- Object key in audio storage (Cloudflare R2, MED-29); the app requests a signed URL for it.
  audio_key         text not null,
  cover_key         text,
  voice             text,
  music_credit      text,
  level             text not null default 'all' check (level in ('beginner', 'intermediate', 'all')),
  sort_order        integer not null default 0,
  published         boolean not null default false,
  premium           boolean not null default true,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (theme_id, slug)
);

create index tracks_theme_id_sort_order_idx on public.tracks (theme_id, sort_order);

create trigger themes_set_updated_at
  before update on public.themes
  for each row execute function public.tg_set_updated_at();

create trigger tracks_set_updated_at
  before update on public.tracks
  for each row execute function public.tg_set_updated_at();

alter table public.themes enable row level security;
alter table public.tracks enable row level security;

-- Anyone may browse the published catalog (the paywall gates playback, not browsing).
-- No insert/update/delete policies: only the service role writes.
create policy "Published themes are readable"
  on public.themes for select
  to anon, authenticated
  using (published);

create policy "Published tracks in published themes are readable"
  on public.tracks for select
  to anon, authenticated
  using (
    published
    and exists (
      select 1 from public.themes
      where themes.id = tracks.theme_id and themes.published
    )
  );
