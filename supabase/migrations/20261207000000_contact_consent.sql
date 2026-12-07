-- Email consent is proof-grade on the server (GDPR art. 7(1)): when it was
-- given or withdrawn is stamped here, never taken from the client, and a
-- check-in date only exists while consent does.
alter table public.profiles add column contact_consent_at timestamptz;

create or replace function public.stamp_contact_consent() returns trigger
language plpgsql as $$
begin
  if new.contact_consent is distinct from old.contact_consent then
    new.contact_consent_at = now();
  end if;
  if not new.contact_consent then
    new.check_back_at = null;
  elsif new.check_back_at is null
     or new.check_back_at < now()
     or new.check_back_at > now() + interval '90 days' then
    -- The client proposes the date (remote config); keep it within reason.
    new.check_back_at = now() + interval '21 days';
  end if;
  return new;
end $$;
create trigger profiles_contact_consent before update of contact_consent, check_back_at on public.profiles
  for each row execute function public.stamp_contact_consent();

alter table public.profiles
  add constraint profiles_check_back_needs_consent check (contact_consent or check_back_at is null);
