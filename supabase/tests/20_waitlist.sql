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

do $$
begin
  if (select count(*) from public.waitlist) <> 2 then raise exception 'FAIL: expected 2 waitlist rows'; end if;
  if not exists (select 1 from public.waitlist where email = 'someone@example.com' and lang = 'fr') then raise exception 'FAIL: email normalised, first language kept'; end if;
  if not exists (select 1 from public.waitlist where email = 'other@example.com' and lang = 'en') then raise exception 'FAIL: language fallback'; end if;
  raise notice 'ok: waitlist rows';
end $$;
