-- Apply after the website calls the `waitlist` edge function: the first
-- version's direct sign-up function skipped the confirmation email.
revoke execute on function public.join_waitlist(text, text, boolean) from anon, authenticated;
drop function public.join_waitlist(text, text, boolean);
