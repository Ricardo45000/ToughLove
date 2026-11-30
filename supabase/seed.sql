-- Default remote config: empty overrides => the app uses its bundled defaults.
-- To change a price, question or limit default without a rebuild, edit
-- `overrides` (deep-merged; arrays replace wholesale). Example:
--   update app_config set overrides = '{"limits":{"defaultDailyLimitMinutes":20}}'
--   where variant = 'default' and schema_version = 1;
insert into public.app_config (variant, schema_version, overrides)
values ('default', 1, '{}'::jsonb)
on conflict (variant, schema_version) do nothing;

-- Example A/B variant selected via the PostHog flag `config-variant`.
insert into public.app_config (variant, schema_version, overrides)
values ('short_onboarding', 1,
  '{"onboarding":{"questionOrder":["prior_attempts","pay_to_pause","lockout_feel"]}}'::jsonb)
on conflict (variant, schema_version) do nothing;
