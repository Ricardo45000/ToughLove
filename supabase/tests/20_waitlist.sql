-- Waitlist: only the edge function (service role) can write; nobody can read
-- through the API; double opt-in with expiring links and abuse limits.
\set ON_ERROR_STOP 1

create or replace function pg_temp.blocked(stmt text, label text) returns void language plpgsql as $$
begin
  execute stmt;
  raise exception 'EXPECTED FAILURE DID NOT HAPPEN: %', label;
exception
  when insufficient_privilege or check_violation or undefined_function then
    raise notice 'ok (blocked): %', label;
end $$;
create or replace function pg_temp.check(ok boolean, label text) returns void language plpgsql as $$
begin
  if ok is not true then raise exception 'FAIL: %', label; end if;
  raise notice 'ok: %', label;
end $$;
create or replace function pg_temp.limited(stmt text, label text) returns void language plpgsql as $$
begin
  execute stmt;
  raise exception 'FAIL: limit did not trigger: %', label;
exception when program_limit_exceeded then raise notice 'ok (blocked): %', label;
end $$;
grant execute on all functions in schema pg_temp to anon, authenticated, service_role;

set role anon;
select pg_temp.blocked($$select public.waitlist_join('a@example.com', 'en', true, 'h1', 'ip')$$, 'anon cannot join directly');
select pg_temp.blocked($$select public.waitlist_confirm('h1')$$, 'anon cannot confirm directly');
select pg_temp.blocked($$select public.waitlist_remove('h1')$$, 'anon cannot remove directly');
select pg_temp.blocked($$select count(*) from public.waitlist$$, 'anon cannot read the waitlist');
select pg_temp.blocked($$select count(*) from public.waitlist_tokens$$, 'anon cannot read tokens');
select pg_temp.blocked($$select count(*) from public.waitlist_attempts$$, 'anon cannot read attempts');
select pg_temp.blocked($$select public.purge_waitlist()$$, 'anon cannot run the purge');
reset role;
set role authenticated;
select pg_temp.blocked($$select count(*) from public.waitlist$$, 'signed-in users cannot read the waitlist');
reset role;

set role service_role;
select pg_temp.check(public.waitlist_join('  Someone@Example.com ', 'fr', true, 'h1', 'ip1'), 'new sign-up sends a confirmation');
select pg_temp.check(not public.waitlist_join('someone@example.com', 'de', true, 'h2', 'ip2'), 'no second email within 10 minutes');
select pg_temp.blocked($$select public.waitlist_join('third@example.com', 'en', false, 'h3', 'ip3')$$, 'joining needs consent');
select pg_temp.blocked($$select public.waitlist_join('not-an-email', 'en', true, 'h4', 'ip4')$$, 'invalid email');
reset role;

-- Two more sends allowed (after 10 minutes each), then never again.
update public.waitlist set last_sent_at = now() - interval '11 minutes';
set role service_role;
select pg_temp.check(public.waitlist_join('someone@example.com', 'pl', true, 'h5', 'ip5'), 'second email after 10 minutes');
reset role;
update public.waitlist set last_sent_at = now() - interval '11 minutes';
set role service_role;
select pg_temp.check(public.waitlist_join('someone@example.com', 'pl', true, 'h6', 'ip6'), 'third email');
reset role;
update public.waitlist set last_sent_at = now() - interval '11 minutes';
set role service_role;
select pg_temp.check(not public.waitlist_join('someone@example.com', 'pl', true, 'h7', 'ip7'), 'never more than 3 emails per address');
select pg_temp.check(not public.waitlist_confirm('wrong'), 'unknown link does nothing');
select pg_temp.check(public.waitlist_confirm('h1'), 'the first link still confirms');
select pg_temp.check(public.waitlist_confirm('h6'), 'confirming twice is fine');
reset role;
select pg_temp.check((select lang = 'pl' and confirmed_at is not null and email = 'someone@example.com' and consent_version = 'website-2026-12-10' from public.waitlist), 'row normalised and confirmed');

-- Failed send: link forgotten, retry allowed, row kept.
set role service_role;
select public.waitlist_join('fail@example.com', 'en', true, 'hf', 'ipf');
select public.waitlist_send_failed('hf');
select pg_temp.check(not public.waitlist_confirm('hf'), 'failed link does not confirm');
select pg_temp.check(public.waitlist_join('fail@example.com', 'en', true, 'hf2', 'ipf'), 'retry right after a failed send');
reset role;

-- Per-IP limit: 5 attempts an hour.
set role service_role;
select public.waitlist_join('x' || g || '@example.com', 'en', true, 'hx' || g, 'busy-ip') from generate_series(1, 5) g;
select pg_temp.limited($$select public.waitlist_join('x6@example.com', 'en', true, 'hx6', 'busy-ip')$$, '6th attempt from one IP');
reset role;

-- Expired links don't confirm, but any old link still removes.
update public.waitlist_tokens set sent_at = now() - interval '8 days' where hash = 'hf2';
set role service_role;
select pg_temp.check(not public.waitlist_confirm('hf2'), 'expired link refused');
select pg_temp.check(public.waitlist_remove('hf2'), 'remove works with an old link');
select pg_temp.check(not public.waitlist_remove('hf'), 'remove reports nothing left');
reset role;

-- Purge: emailed but unconfirmed after 7 days; added without email: kept.
update public.waitlist set last_sent_at = now() - interval '8 days' where email = 'x1@example.com';
update public.waitlist_tokens set sent_at = now() - interval '8 days' where waitlist_id = (select id from public.waitlist where email = 'x1@example.com');
update public.waitlist set notified_at = now() - interval '31 days' where email = 'someone@example.com';
update public.waitlist_attempts set at = now() - interval '2 days' where ip_hash = 'ip1';
set role service_role;
select public.waitlist_add('nodomain@example.com', 'de', true, 'ipn');
select pg_temp.blocked($$select public.waitlist_add('nc@example.com', 'en', false, 'ipn')$$, 'add needs consent');
reset role;
update public.waitlist set consent_at = now() - interval '30 days' where email = 'nodomain@example.com';
select public.purge_waitlist();
select pg_temp.check(not exists (select 1 from public.waitlist where email in ('x1@example.com', 'someone@example.com')), 'purge removes stale rows');
select pg_temp.check(exists (select 1 from public.waitlist where email = 'nodomain@example.com' and confirmed_at is null and send_count = 0), 'sign-ups added without email are kept');
select pg_temp.check(not exists (select 1 from public.waitlist_attempts where ip_hash = 'ip1'), 'old attempts purged');
set role anon;
select pg_temp.blocked($$select public.waitlist_add('a@example.com', 'en', true, 'ip')$$, 'anon cannot add directly');
reset role;

-- Site-wide cap on new sign-ups.
insert into public.waitlist (email, consent_version) select 'f' || g || '@example.com', 'test' from generate_series(1, 300) g;
set role service_role;
select pg_temp.limited($$select public.waitlist_join('late@example.com', 'en', true, 'hl', 'other-ip')$$, 'site-wide cap');
reset role;
