-- Waitlist: only the edge function (service role) can write; nobody can read
-- through the API; double opt-in with expiring links.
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
grant execute on all functions in schema pg_temp to anon, authenticated, service_role;

set role anon;
select pg_temp.blocked($$select public.waitlist_join('a@example.com', 'en', true, 'h1')$$, 'anon cannot join directly');
select pg_temp.blocked($$select public.waitlist_confirm('h1')$$, 'anon cannot confirm directly');
select pg_temp.blocked($$select public.waitlist_remove('h1')$$, 'anon cannot remove directly');
select pg_temp.blocked($$select count(*) from public.waitlist$$, 'anon cannot read the waitlist');
select pg_temp.blocked($$select public.purge_waitlist()$$, 'anon cannot run the purge');
reset role;
set role authenticated;
select pg_temp.blocked($$select count(*) from public.waitlist$$, 'signed-in users cannot read the waitlist');
reset role;

set role service_role;
select pg_temp.check(public.waitlist_join('  Someone@Example.com ', 'fr', true, 'h1'), 'new sign-up sends a confirmation');
select pg_temp.check(not public.waitlist_join('someone@example.com', 'de', true, 'h2'), 'no second email within 10 minutes');
select pg_temp.blocked($$select public.waitlist_join('third@example.com', 'en', false, 'h3')$$, 'joining needs consent');
select pg_temp.blocked($$select public.waitlist_join('not-an-email', 'en', true, 'h4')$$, 'invalid email');
select pg_temp.check(not public.waitlist_confirm('wrong'), 'unknown link does nothing');
select pg_temp.check(public.waitlist_confirm('h1'), 'link confirms');
select pg_temp.check(public.waitlist_confirm('h1'), 'confirming twice is fine');
select pg_temp.check(not public.waitlist_join('someone@example.com', 'en', true, 'h5'), 'confirmed: no new email');
reset role;

select pg_temp.check((select lang = 'fr' and confirmed_at is not null and email = 'someone@example.com' from public.waitlist), 'row normalised and confirmed');

-- Resend after 10 minutes replaces the link; old link stops working.
update public.waitlist set confirmed_at = null, confirm_sent_at = now() - interval '11 minutes';
set role service_role;
select pg_temp.check(public.waitlist_join('someone@example.com', 'pl', true, 'h6'), 'resend after 10 minutes');
select pg_temp.check(not public.waitlist_confirm('h1'), 'old link replaced');
reset role;

-- Links expire after 7 days.
update public.waitlist set confirm_sent_at = now() - interval '8 days';
set role service_role;
select pg_temp.check(not public.waitlist_confirm('h6'), 'expired link refused');
select pg_temp.check(public.waitlist_remove('h6'), 'remove works with any link');
select pg_temp.check(not public.waitlist_remove('h6'), 'remove is idempotent');
select public.waitlist_join('old@example.com', 'en', true, 'h7');
select public.waitlist_join('sent@example.com', 'en', true, 'h8');
select public.waitlist_join('fresh@example.com', 'en', true, 'h9');
reset role;

-- Purge: unconfirmed after 7 days, notified after 30 days.
update public.waitlist set confirm_sent_at = now() - interval '8 days' where email = 'old@example.com';
update public.waitlist set confirmed_at = now(), notified_at = now() - interval '31 days' where email = 'sent@example.com';
select public.purge_waitlist();
select pg_temp.check((select array_agg(email) = array['fresh@example.com'] from public.waitlist), 'purge keeps only current rows');

-- Flood guard.
insert into public.waitlist (email, consent_version) select 'f' || g || '@example.com', 'test' from generate_series(1, 299) g;
set role service_role;
do $$ begin
  begin
    perform public.waitlist_join('late@example.com', 'en', true, 'h10');
    raise exception 'FAIL: flood guard did not trigger';
  exception when program_limit_exceeded then raise notice 'ok (blocked): flood guard';
  end;
end $$;
reset role;
