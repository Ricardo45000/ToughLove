-- RLS + constraint assertions. Any failed expectation raises and fails CI.
\set ON_ERROR_STOP 1

create or replace function pg_temp.expect_error(stmt text, label text) returns void language plpgsql as $$
begin
  execute stmt;
  raise exception 'EXPECTED FAILURE DID NOT HAPPEN: %', label;
exception
  when insufficient_privilege or check_violation or unique_violation then
    raise notice 'ok (blocked): %', label;
end $$;

create or replace function pg_temp.expect_eq(actual bigint, expected bigint, label text) returns void language plpgsql as $$
begin
  if actual is distinct from expected then
    raise exception 'FAIL %: expected %, got %', label, expected, actual;
  end if;
  raise notice 'ok: %', label;
end $$;

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'a@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'b@example.com');
select pg_temp.expect_eq((select count(*) from public.profiles), 2, 'signup trigger creates profiles');

grant execute on all functions in schema pg_temp to authenticated, anon;
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';

select pg_temp.expect_eq((select count(*) from public.users), 1, 'user sees only own users row');
select pg_temp.expect_eq((select count(*) from public.profiles), 1, 'user sees only own profile');
update public.profiles set age_verified = true;
select pg_temp.expect_eq((select count(*) from public.profiles where age_verified_at is not null), 1, 'age verification is server-stamped');
select pg_temp.expect_error($$update public.profiles set entitlement = 'active'$$, 'client cannot grant entitlement');
update public.profiles set contact_consent = true, check_back_at = now() + interval '5 years';
select pg_temp.expect_eq((select count(*) from public.profiles where contact_consent_at is not null and check_back_at < now() + interval '91 days'), 1, 'consent is server-stamped and the check-in date clamped');
update public.profiles set contact_consent = false, check_back_at = now() + interval '3 days';
select pg_temp.expect_eq((select count(*) from public.profiles where check_back_at is null and not contact_consent), 1, 'withdrawing consent clears the check-in date');
select pg_temp.expect_error($$update public.profiles set contact_consent_at = now()$$, 'client cannot set the consent timestamp');
select pg_temp.expect_error($$update public.profiles set plan = 'lifetime'$$, 'client cannot set plan');
select pg_temp.expect_error($$update public.users set email = 'x@example.com'$$, 'client cannot change mirrored email');
update public.users set onboarding_status = 'in_progress', country = 'DE';

insert into public.app_limits (user_id, app_id, daily_limit_minutes)
  values ('11111111-1111-1111-1111-111111111111', 'instagram', 30);
select pg_temp.expect_error(
  $$insert into public.app_limits (user_id, app_id, daily_limit_minutes) values ('22222222-2222-2222-2222-222222222222', 'instagram', 30)$$,
  'cannot write another user''s limits');

insert into public.goals (user_id, category, priority) values
  ('11111111-1111-1111-1111-111111111111', 'sleep', 1),
  ('11111111-1111-1111-1111-111111111111', 'family', 2),
  ('11111111-1111-1111-1111-111111111111', 'reading', 3);
select pg_temp.expect_error(
  $$insert into public.goals (user_id, category, priority) values ('11111111-1111-1111-1111-111111111111', 'fitness', 4)$$,
  'max three goals');
insert into public.goals (user_id, category, free_text) values ('11111111-1111-1111-1111-111111111111', 'other', 'Learn guitar');

insert into public.usage_events (user_id, app_id, date, minutes_used)
  values ('11111111-1111-1111-1111-111111111111', 'instagram', '2026-11-30', 20)
  on conflict (user_id, app_id, date) do update set minutes_used = excluded.minutes_used;
insert into public.usage_events (user_id, app_id, date, minutes_used)
  values ('11111111-1111-1111-1111-111111111111', 'instagram', '2026-11-30', 25)
  on conflict (user_id, app_id, date) do update set minutes_used = excluded.minutes_used;
select pg_temp.expect_eq((select count(*) from public.usage_events), 1, 'usage upsert is idempotent per day');

select pg_temp.expect_error(
  $$insert into public.purchases (user_id, product_id, type, revenuecat_event_id, purchased_at) values ('11111111-1111-1111-1111-111111111111', 'x', 'extra_time', 'e1', now())$$,
  'clients cannot insert purchases');
select pg_temp.expect_error($$insert into public.app_config (variant, schema_version) values ('evil', 1)$$, 'clients cannot write config');

reset role;
set role anon;
select pg_temp.expect_eq((select count(*) from public.app_config), 2, 'anon can read active config');
select pg_temp.expect_eq((select count(*) from public.users), 0, 'anon sees no users');
reset role;

delete from auth.users where id = '11111111-1111-1111-1111-111111111111';
select pg_temp.expect_eq((select count(*) from public.goals) + (select count(*) from public.app_limits), 0, 'account deletion cascades');
