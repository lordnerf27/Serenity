-- MED-30: a signed-in person can delete their own account and everything stored about them.
--
-- One function the app (and later the website's deletion page, MED-64) calls with the person's
-- own session. It deletes the auth.users row; every table that holds a person's data references
-- auth.users with ON DELETE CASCADE, so the rest goes with it in the same transaction. Verified
-- against the live database on 15 Dec before writing this: profiles, plays, favourites, sessions
-- and push_subscriptions all cascade, as do Supabase's own auth.* tables.
--
-- SECURITY DEFINER because the `authenticated` role cannot touch auth.users; the function runs as
-- its owner (postgres, which holds DELETE on auth.users — also checked). It can only ever delete
-- the caller: the id comes from auth.uid(), never from an argument. search_path is empty so no
-- object in a schema the caller controls can stand in for the ones named here.
--
-- A database function rather than an Edge Function (as MED-30 first described): the same guarantee
-- with nothing extra to deploy, no service-role key to hold anywhere, and one transaction instead
-- of a function that could delete the user and then fail half-way through their data.

create function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := auth.uid();
begin
  if caller is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;

  delete from auth.users where id = caller;
end;
$$;

comment on function public.delete_my_account() is
  'Deletes the calling user and, through ON DELETE CASCADE, all of their rows. MED-30.';

-- Functions are executable by PUBLIC by default; only a signed-in person may call this one.
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
