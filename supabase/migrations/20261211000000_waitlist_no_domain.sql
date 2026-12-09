-- Until a sending domain is verified in Resend, the waitlist can't email
-- strangers. The edge function then adds sign-ups with waitlist_add() (consent
-- recorded, no confirmation email). Once WAITLIST_FROM is set, new sign-ups
-- get the confirmation email again, and these rows can be asked to confirm
-- before the launch email.
create function public.waitlist_add(p_email text, p_lang text, p_consent boolean, p_ip_hash text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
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
  values (
    lower(trim(p_email)),
    case when p_lang in ('en', 'fr', 'de', 'es', 'pt', 'pl') then p_lang else 'en' end,
    'website-2026-12-10'
  )
  on conflict ((lower(email))) do nothing;
end $$;
revoke execute on function public.waitlist_add(text, text, boolean, text) from public, anon, authenticated;
grant execute on function public.waitlist_add(text, text, boolean, text) to service_role;

-- Only sign-ups that were sent a confirmation email and ignored it for 7 days
-- are deleted; ones added without an email wait for the launch email.
create or replace function public.purge_waitlist() returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.waitlist
  where notified_at < now() - interval '30 days'
     or (confirmed_at is null and send_count > 0 and last_sent_at < now() - interval '7 days'
         and not exists (select 1 from public.waitlist_tokens t where t.waitlist_id = waitlist.id and t.sent_at > now() - interval '7 days'));
  delete from public.waitlist_attempts where at < now() - interval '1 day';
end $$;
