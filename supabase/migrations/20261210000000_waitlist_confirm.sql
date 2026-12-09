-- Waitlist double opt-in. Sign-ups now go through the `waitlist` edge function,
-- which emails a confirmation link (Resend). Only confirmed rows get the launch
-- email. Tokens are random, sent only by email, and stored as SHA-256 hashes.
alter table public.waitlist
  add column confirm_token_hash text,
  add column confirm_sent_at timestamptz,
  add column confirmed_at timestamptz;
create unique index waitlist_token_key on public.waitlist (confirm_token_hash);

-- The website no longer writes directly: only the edge function (service role).
revoke execute on function public.join_waitlist(text, text, boolean) from anon, authenticated;
drop function public.join_waitlist(text, text, boolean);

-- Adds or refreshes a sign-up. Returns true when a confirmation email should go
-- out (new, or unconfirmed and the last email is over 10 minutes old). The edge
-- function answers the same way either way, so nobody can probe the list.
create function public.waitlist_join(p_email text, p_lang text, p_consent boolean, p_token_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := lower(trim(p_email));
  v_lang text := case when p_lang in ('en', 'fr', 'de', 'es', 'pt', 'pl') then p_lang else 'en' end;
  v_row public.waitlist;
begin
  if p_consent is not true then
    raise exception 'consent required' using errcode = 'check_violation';
  end if;
  if (select count(*) from public.waitlist where consent_at > now() - interval '1 hour') >= 300 then
    raise exception 'too many sign-ups, try later' using errcode = 'program_limit_exceeded';
  end if;
  select * into v_row from public.waitlist where lower(email) = v_email;
  if not found then
    insert into public.waitlist (email, lang, consent_version, confirm_token_hash, confirm_sent_at)
    values (v_email, v_lang, 'website-2026-12-09', p_token_hash, now());
    return true;
  end if;
  if v_row.confirmed_at is not null or v_row.confirm_sent_at > now() - interval '10 minutes' then
    return false;
  end if;
  update public.waitlist
  set lang = v_lang, consent_at = now(), confirm_token_hash = p_token_hash, confirm_sent_at = now()
  where id = v_row.id;
  return true;
end $$;

-- Confirms with the emailed link. Links expire after 7 days.
create function public.waitlist_confirm(p_token_hash text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  with done as (
    update public.waitlist
    set confirmed_at = coalesce(confirmed_at, now())
    where confirm_token_hash = p_token_hash and confirm_sent_at > now() - interval '7 days'
    returning 1
  )
  select exists (select 1 from done);
$$;

-- "Remove me": deletes the row for that link, confirmed or not. No expiry.
create function public.waitlist_remove(p_token_hash text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  with gone as (delete from public.waitlist where confirm_token_hash = p_token_hash returning 1)
  select exists (select 1 from gone);
$$;

revoke execute on function public.waitlist_join(text, text, boolean, text) from public, anon, authenticated;
revoke execute on function public.waitlist_confirm(text) from public, anon, authenticated;
revoke execute on function public.waitlist_remove(text) from public, anon, authenticated;
grant execute on function public.waitlist_join(text, text, boolean, text) to service_role;
grant execute on function public.waitlist_confirm(text) to service_role;
grant execute on function public.waitlist_remove(text) to service_role;

-- Unconfirmed sign-ups are deleted after 7 days; emailed ones 30 days after launch.
create or replace function public.purge_waitlist() returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.waitlist
  where notified_at < now() - interval '30 days'
     or (confirmed_at is null and coalesce(confirm_sent_at, consent_at) < now() - interval '7 days');
$$;
