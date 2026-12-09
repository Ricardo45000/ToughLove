-- Pre-launch waitlist, filled from the website (/#plan).
-- Stores only an email, its language and when the person agreed. Quiz answers
-- never leave the browser. The table has RLS on and no policies, so nobody can
-- read it through the API; the website writes through join_waitlist() only.
create table public.waitlist (
  id bigint generated always as identity primary key,
  email text not null check (length(email) between 6 and 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  lang text not null default 'en' check (lang in ('en', 'fr', 'de', 'es', 'pt', 'pl')),
  consent_at timestamptz not null default now(),
  -- Which consent wording the person saw (GDPR Art. 7(1): consent must be provable).
  consent_version text not null,
  notified_at timestamptz
);
create unique index waitlist_email_key on public.waitlist (lower(email));
create index waitlist_consent_at_idx on public.waitlist (consent_at);
alter table public.waitlist enable row level security;
revoke all on public.waitlist from anon, authenticated;

-- Always returns nothing, whether the email was new or already listed, so the
-- function can't be used to find out who signed up.
create function public.join_waitlist(p_email text, p_lang text, p_consent boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_consent is not true then
    raise exception 'consent required' using errcode = 'check_violation';
  end if;
  -- Flood guard: the key is public, so cap sign-ups site-wide. A real launch
  -- page sees far fewer; a script filling the table hits this quickly.
  if (select count(*) from public.waitlist where consent_at > now() - interval '1 hour') >= 300 then
    raise exception 'too many sign-ups, try later' using errcode = 'program_limit_exceeded';
  end if;
  insert into public.waitlist (email, lang, consent_version)
  values (
    lower(trim(p_email)),
    case when p_lang in ('en', 'fr', 'de', 'es', 'pt', 'pl') then p_lang else 'en' end,
    'website-2026-12-09'
  )
  on conflict ((lower(email))) do nothing;
end $$;

revoke execute on function public.join_waitlist(text, text, boolean) from public;
grant execute on function public.join_waitlist(text, text, boolean) to anon, authenticated;

-- The privacy policy promises deletion within 30 days of the launch email.
-- Whoever sends that email sets notified_at; this removes the rows afterwards.
create function public.purge_waitlist() returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.waitlist where notified_at < now() - interval '30 days';
$$;
revoke execute on function public.purge_waitlist() from public, anon, authenticated;

-- Run it daily where pg_cron exists (Supabase); local test databases skip this.
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('purge-waitlist', '17 3 * * *', 'select public.purge_waitlist()');
  end if;
end $$;
