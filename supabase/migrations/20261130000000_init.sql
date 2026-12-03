-- ToughLove — initial schema (Milestone 1).
-- Every table has Row Level Security enabled. Clients only ever hold the anon
-- key + a user JWT; privileged writes (entitlements, purchases) happen in Edge
-- Functions with the service role.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.onboarding_status as enum ('not_started', 'in_progress', 'not_ready', 'completed');
create type public.plan_id as enum ('none', 'days90', 'annual', 'lifetime');
create type public.entitlement_state as enum ('none', 'trial', 'active', 'billing_retry', 'expired');
create type public.purchase_type as enum ('subscription', 'extra_time', 'lifetime');
create type public.goal_category as enum ('sleep', 'fitness', 'family', 'hobbies', 'reading', 'other');

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------------------
-- users: public mirror of auth.users with app-level fields
-- ---------------------------------------------------------------------------
create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  created_at timestamptz not null default now(),
  country text check (country is null or country ~ '^[A-Z]{2}$'),
  onboarding_status public.onboarding_status not null default 'not_started'
);

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table public.profiles (
  user_id uuid primary key references public.users (id) on delete cascade,
  age_verified boolean not null default false,          -- self-declared 18+
  age_verified_at timestamptz,
  plan public.plan_id not null default 'none',          -- server-managed (RevenueCat webhook)
  trial_ends_at timestamptz,                            -- server-managed
  entitlement public.entitlement_state not null default 'none', -- server-managed
  contact_consent boolean not null default false,       -- may we email them (e.g. "check back later")
  check_back_at timestamptz,
  updated_at timestamptz not null default now()
);
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- Server-stamped age verification time; never trust the client clock.
create or replace function public.stamp_age_verified() returns trigger
language plpgsql as $$
begin
  if new.age_verified and not coalesce(old.age_verified, false) then
    new.age_verified_at = now();
  elsif not new.age_verified then
    new.age_verified_at = null;
  end if;
  return new;
end $$;
create trigger profiles_age_stamp before update of age_verified on public.profiles
  for each row execute function public.stamp_age_verified();

-- Create users + profiles rows whenever someone signs up.
create or replace function public.handle_new_auth_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.users (id, email) values (new.id, new.email)
    on conflict (id) do nothing;
  insert into public.profiles (user_id) values (new.id)
    on conflict (user_id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_auth_user();

create or replace function public.handle_auth_user_email_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.users set email = new.email where id = new.id;
  return new;
end $$;
create trigger on_auth_user_email_changed after update of email on auth.users
  for each row when (old.email is distinct from new.email)
  execute function public.handle_auth_user_email_change();

-- ---------------------------------------------------------------------------
-- onboarding_answers — free text is stored verbatim for human review only.
-- ---------------------------------------------------------------------------
create table public.onboarding_answers (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.users (id) on delete cascade,
  question_id text not null check (length(question_id) between 1 and 64),
  answer jsonb not null,                 -- option id array, boolean, or {"text": "..."}
  is_free_text boolean not null default false,
  config_variant text,                   -- which remote-config variant produced the question
  created_at timestamptz not null default now(),
  unique (user_id, question_id),
  check (not is_free_text or length(answer::text) <= 4000)
);

-- ---------------------------------------------------------------------------
-- goals — up to 3 categories (priority 1..3) plus one free-text "other" row.
-- ---------------------------------------------------------------------------
create table public.goals (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.users (id) on delete cascade,
  category public.goal_category not null,
  free_text text check (free_text is null or length(free_text) <= 500),
  priority smallint check (priority between 1 and 3),
  created_at timestamptz not null default now(),
  unique (user_id, category),
  unique (user_id, priority),
  check ((category = 'other') = (priority is null)),
  check (category <> 'other' or free_text is not null)
);

-- ---------------------------------------------------------------------------
-- app_limits
-- ---------------------------------------------------------------------------
create table public.app_limits (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.users (id) on delete cascade,
  app_id text not null check (app_id ~ '^[a-z0-9_]{1,32}$'),
  daily_limit_minutes integer not null check (daily_limit_minutes between 1 and 1440),
  group_key text,                        -- apps sharing a group_key share one combined limit
  reset_policy jsonb not null default '{"maxResets": 1, "period": "month"}'::jsonb,
  updated_at timestamptz not null default now(),
  unique (user_id, app_id),
  check (jsonb_typeof(reset_policy) = 'object')
);
create trigger app_limits_touch before update on public.app_limits
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- usage_events — one row per user/app/day; clients upsert idempotently when
-- they come back online.
-- ---------------------------------------------------------------------------
create table public.usage_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.users (id) on delete cascade,
  app_id text not null check (app_id ~ '^[a-z0-9_]{1,32}$'),
  date date not null,
  minutes_used integer not null check (minutes_used between 0 and 1440),
  updated_at timestamptz not null default now(),
  unique (user_id, app_id, date)
);
create index usage_events_user_date on public.usage_events (user_id, date desc);
create trigger usage_events_touch before update on public.usage_events
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- purchases — written only by the RevenueCat webhook (service role).
-- ---------------------------------------------------------------------------
create table public.purchases (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.users (id) on delete cascade,
  product_id text not null,
  type public.purchase_type not null,
  revenuecat_event_id text not null unique,   -- idempotency key for webhook retries
  minutes_granted integer check (minutes_granted is null or minutes_granted > 0),
  app_id text,                                -- extra time: which app/group it unlocked
  purchased_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index purchases_user on public.purchases (user_id, purchased_at desc);

-- ---------------------------------------------------------------------------
-- app_config — remote overrides deep-merged over the app's bundled defaults.
-- Public read (needed before sign-in for onboarding copy); write via dashboard.
-- ---------------------------------------------------------------------------
create table public.app_config (
  id bigint generated always as identity primary key,
  variant text not null default 'default' check (variant ~ '^[a-z0-9_-]{1,32}$'),
  schema_version integer not null,
  overrides jsonb not null default '{}'::jsonb check (jsonb_typeof(overrides) = 'object'),
  is_active boolean not null default true,
  updated_at timestamptz not null default now(),
  unique (variant, schema_version)
);
create trigger app_config_touch before update on public.app_config
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.users enable row level security;
alter table public.profiles enable row level security;
alter table public.onboarding_answers enable row level security;
alter table public.goals enable row level security;
alter table public.app_limits enable row level security;
alter table public.usage_events enable row level security;
alter table public.purchases enable row level security;
alter table public.app_config enable row level security;

-- users: read own row; update only country + onboarding_status.
create policy users_select_own on public.users for select to authenticated
  using ((select auth.uid()) = id);
create policy users_update_own on public.users for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
revoke update on public.users from authenticated, anon;
grant update (country, onboarding_status) on public.users to authenticated;

-- profiles: read own; update only user-controlled columns. plan / entitlement /
-- trial_ends_at are writable by the service role only.
create policy profiles_select_own on public.profiles for select to authenticated
  using ((select auth.uid()) = user_id);
create policy profiles_update_own on public.profiles for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke update on public.profiles from authenticated, anon;
grant update (age_verified, contact_consent, check_back_at) on public.profiles to authenticated;

-- Owner-scoped CRUD for user-generated tables.
do $$
declare t text;
begin
  foreach t in array array['onboarding_answers', 'goals', 'app_limits', 'usage_events'] loop
    execute format('create policy %1$s_select_own on public.%1$s for select to authenticated using ((select auth.uid()) = user_id)', t);
    execute format('create policy %1$s_insert_own on public.%1$s for insert to authenticated with check ((select auth.uid()) = user_id)', t);
    execute format('create policy %1$s_update_own on public.%1$s for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
    execute format('create policy %1$s_delete_own on public.%1$s for delete to authenticated using ((select auth.uid()) = user_id)', t);
  end loop;
end $$;

-- purchases: read-only for owners.
create policy purchases_select_own on public.purchases for select to authenticated
  using ((select auth.uid()) = user_id);

-- app_config: anyone may read active rows; nobody but the service role writes.
create policy app_config_read_active on public.app_config for select to anon, authenticated
  using (is_active);

-- Max 3 category goals per user is enforced by unique (user_id, priority) with
-- priority in 1..3; "other" (free text) rows have no priority.
