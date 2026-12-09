-- Waitlist: write-only through join_waitlist(), never readable through the API.
\set ON_ERROR_STOP 1

create or replace function pg_temp.blocked(stmt text, label text) returns void language plpgsql as $$
begin
  execute stmt;
  raise exception 'EXPECTED FAILURE DID NOT HAPPEN: %', label;
exception
  when insufficient_privilege or check_violation then
    raise notice 'ok (blocked): %', label;
end $$;
grant execute on all functions in schema pg_temp to anon;

set role anon;
select public.join_waitlist('  Someone@Example.com ', 'fr', true);
select public.join_waitlist('someone@example.com', 'de', true); -- duplicate: silently ignored
select public.join_waitlist('other@example.com', 'xx', true);   -- unknown language falls back to en
select pg_temp.blocked($$select public.join_waitlist('third@example.com', 'en', false)$$, 'joining needs consent');
select pg_temp.blocked($$select public.join_waitlist('not-an-email', 'en', true)$$, 'invalid email');
select pg_temp.blocked($$select count(*) from public.waitlist$$, 'anon cannot read the waitlist');
select pg_temp.blocked($$insert into public.waitlist (email) values ('x@example.com')$$, 'anon cannot insert directly');
reset role;

set role authenticated;
select pg_temp.blocked($$select count(*) from public.waitlist$$, 'signed-in users cannot read the waitlist');
reset role;

set role anon;
select pg_temp.blocked($$select public.purge_waitlist()$$, 'anon cannot run the purge');
reset role;

do $$
begin
  if (select count(*) from public.waitlist) <> 2 then raise exception 'FAIL: expected 2 waitlist rows'; end if;
  if not exists (select 1 from public.waitlist where email = 'someone@example.com' and lang = 'fr') then raise exception 'FAIL: email normalised, first language kept'; end if;
  if not exists (select 1 from public.waitlist where email = 'other@example.com' and lang = 'en') then raise exception 'FAIL: language fallback'; end if;
  if exists (select 1 from public.waitlist where consent_version <> 'website-2026-12-09') then raise exception 'FAIL: consent version'; end if;
  raise notice 'ok: waitlist rows';
end $$;

-- Purge removes only rows emailed more than 30 days ago.
update public.waitlist set notified_at = now() - interval '31 days' where email = 'someone@example.com';
update public.waitlist set notified_at = now() - interval '2 days' where email = 'other@example.com';
select public.purge_waitlist();
do $$ begin
  if (select count(*) from public.waitlist) <> 1 or exists (select 1 from public.waitlist where email = 'someone@example.com') then raise exception 'FAIL: purge'; end if;
  raise notice 'ok: purge after 30 days';
end $$;

-- Flood guard: the 301st sign-up within an hour is refused.
insert into public.waitlist (email, consent_version) select 'f' || g || '@example.com', 'test' from generate_series(1, 299) g;
do $$ begin
  begin
    perform public.join_waitlist('late@example.com', 'en', true);
    raise exception 'FAIL: flood guard did not trigger';
  exception when program_limit_exceeded then raise notice 'ok (blocked): flood guard';
  end;
end $$;
