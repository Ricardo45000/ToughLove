-- Waitlist double opt-in. Sign-ups go through the `waitlist` edge function,
-- which emails a confirmation link (Resend). Only confirmed rows get the launch
-- email. Tokens are random, sent only by email, and stored as SHA-256 hashes.
-- Every link ever sent for an address keeps working for "remove".
-- join_waitlist() from the first migration stays until the website uses the
-- edge function; 20261212000000_waitlist_drop_v1.sql removes it.
alter table public.waitlist
  add column confirmed_at timestamptz,
  add column send_count int not null default 0,
  add column last_sent_at timestamptz;

create table public.waitlist_tokens (
  hash text primary key,
  waitlist_id bigint not null references public.waitlist (id) on delete cascade,
  sent_at timestamptz not null default now()
);
create index waitlist_tokens_waitlist_idx on public.waitlist_tokens (waitlist_id);

-- Sign-up attempts per hashed IP address, kept for one day, to stop someone
-- using the form to flood other people's inboxes.
create table public.waitlist_attempts (
  ip_hash text not null,
  at timestamptz not null default now()
);
create index waitlist_attempts_idx on public.waitlist_attempts (ip_hash, at);

alter table public.waitlist_tokens enable row level security;
alter table public.waitlist_attempts enable row level security;
revoke all on public.waitlist_tokens, public.waitlist_attempts from anon, authenticated;

-- Adds or refreshes a sign-up. Returns true when a confirmation email should go
-- out. The edge function answers the same way either way, so nobody can probe
-- the list. Limits: 5 attempts an hour per IP, 3 emails per address ever, one
-- per 10 minutes, 300 new sign-ups an hour site-wide.
create function public.waitlist_join(p_email text, p_lang text, p_consent boolean, p_token_hash text, p_ip_hash text)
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
  if (select count(*) from public.waitlist_attempts where ip_hash = p_ip_hash and at > now() - interval '1 hour') >= 5
     or (select count(*) from public.waitlist where consent_at > now() - interval '1 hour') >= 300 then
    raise exception 'too many sign-ups, try later' using errcode = 'program_limit_exceeded';
  end if;
  insert into public.waitlist_attempts (ip_hash) values (p_ip_hash);

  insert into public.waitlist (email, lang, consent_version)
  values (v_email, v_lang, 'website-2026-12-10')
  on conflict ((lower(email))) do nothing;
  select * into v_row from public.waitlist where lower(email) = v_email;

  if v_row.confirmed_at is not null or v_row.send_count >= 3 or v_row.last_sent_at > now() - interval '10 minutes' then
    return false;
  end if;
  -- consent_at stays the first sign-up time, so unconfirmed rows still go after 7 days.
  update public.waitlist set lang = v_lang, send_count = send_count + 1, last_sent_at = now() where id = v_row.id;
  insert into public.waitlist_tokens (hash, waitlist_id) values (p_token_hash, v_row.id);
  return true;
end $$;

-- The email never left: forget that link and allow another try right away.
create function public.waitlist_send_failed(p_token_hash text)
returns void
language sql
security definer
set search_path = ''
as $$
  with t as (delete from public.waitlist_tokens where hash = p_token_hash returning waitlist_id)
  update public.waitlist set last_sent_at = null where id in (select waitlist_id from t);
$$;

-- Confirms with an emailed link sent in the last 7 days.
create function public.waitlist_confirm(p_token_hash text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  with done as (
    update public.waitlist
    set confirmed_at = coalesce(confirmed_at, now())
    where id = (select waitlist_id from public.waitlist_tokens where hash = p_token_hash and sent_at > now() - interval '7 days')
    returning 1
  )
  select exists (select 1 from done);
$$;

-- "Remove me": deletes the address for any link ever sent to it.
create function public.waitlist_remove(p_token_hash text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  with gone as (
    delete from public.waitlist where id = (select waitlist_id from public.waitlist_tokens where hash = p_token_hash)
    returning 1
  )
  select exists (select 1 from gone);
$$;

revoke execute on function public.waitlist_join(text, text, boolean, text, text) from public, anon, authenticated;
revoke execute on function public.waitlist_send_failed(text) from public, anon, authenticated;
revoke execute on function public.waitlist_confirm(text) from public, anon, authenticated;
revoke execute on function public.waitlist_remove(text) from public, anon, authenticated;
grant execute on function public.waitlist_join(text, text, boolean, text, text) to service_role;
grant execute on function public.waitlist_send_failed(text) to service_role;
grant execute on function public.waitlist_confirm(text) to service_role;
grant execute on function public.waitlist_remove(text) to service_role;

-- Unconfirmed sign-ups go 7 days after the first sign-up, emailed ones 30 days
-- after the launch email, attempt records after a day.
create or replace function public.purge_waitlist() returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.waitlist
  where notified_at < now() - interval '30 days'
     or (confirmed_at is null and consent_at < now() - interval '7 days');
  delete from public.waitlist_attempts where at < now() - interval '1 day';
end $$;
