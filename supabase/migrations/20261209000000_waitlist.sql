-- Pre-launch waitlist, filled from the website (/#plan).
-- Stores only an email, its language and when the person agreed. Quiz answers
-- never leave the browser. The table has RLS on and no policies, so nobody can
-- read it through the API; the website writes through join_waitlist() only.
create table public.waitlist (
  id bigint generated always as identity primary key,
  email text not null check (length(email) between 6 and 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  lang text not null default 'en' check (lang in ('en', 'fr', 'de', 'es', 'pt', 'pl')),
  consent_at timestamptz not null default now(),
  notified_at timestamptz
);
create unique index waitlist_email_key on public.waitlist (lower(email));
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
  insert into public.waitlist (email, lang)
  values (
    lower(trim(p_email)),
    case when p_lang in ('en', 'fr', 'de', 'es', 'pt', 'pl') then p_lang else 'en' end
  )
  on conflict ((lower(email))) do nothing;
end $$;

revoke execute on function public.join_waitlist(text, text, boolean) from public;
grant execute on function public.join_waitlist(text, text, boolean) to anon, authenticated;
