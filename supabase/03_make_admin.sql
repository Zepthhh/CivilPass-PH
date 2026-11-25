-- Register and verify your account in the app first.
-- Replace the address below with your own confirmed account email.
insert into public.admin_members(user_id)
select id from auth.users where lower(email)=lower('YOUR_EMAIL@example.com') and email_confirmed_at is not null
on conflict do nothing;
select a.user_id,u.email from public.admin_members a join auth.users u on u.id=a.user_id;
-- To revoke: delete from public.admin_members where user_id='YOUR_USER_UUID';
