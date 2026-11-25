# Integration and security acceptance checklist

Run against a disposable Supabase project first. Use a fresh database with `01_schema.sql`, `02_seed_questions.sql` and three confirmed accounts A (ordinary), B (ordinary), C (admin). Promote only C using `03_make_admin.sql`. Never use the service-role key for these tests: it bypasses RLS.

## Browser / Auth / offline

- Guest can access all subjects and finish a practice test. Reload and verify history stays. Sign up, verify email, log in, and verify the guest workspace did not automatically transfer. Copy guest progress explicitly if desired. Test password reset and signing out/in.
- A finishes a quiz, bookmarks an item, changes settings; wait for "All changes synced". B signs in on the same browser; A's private progress is absent. A signs in on another device, confirms cloud progress arrives. Use a separate browser profile for simultaneous-device tests.
- Install the production build from HTTPS/localhost. Turn off network (DevTools Offline and airplane mode where applicable), reload, answer questions, finish a practice quiz and restart. Restore network; verify the new progress appears on the server and a second device. Initial login requires network. Simulate a request failure and ensure the local changes are retained.
- Start a quiz, then change the question from C on another device; the original session should retain its original choices, answer and explanation. Archive a question; refresh the bank in A and verify new quizzes exclude it. Restore in C and verify it is eligible again.
- With A signed in on two devices, let both sync the same version. Go offline on one, change both copies, then reconnect. A conflict must appear. Export backup first; test both options. Keep device must compare-and-swap against the remote version shown, not blindly overwrite. Close/reopen before sync and confirm pending changes remain. Test reset data and intentional backup import.
- Verify mobile and desktop layout, light/dark appearance, keyboard controls and PWA install. Test admin editing, archive/restore, pagination, invalid inputs and stale edit conflicts.

## RLS tests (SQL Editor with authenticated impersonation)

Replace UUID placeholders with real user IDs from Authentication > Users. Use **separate transactions**, especially for deliberately denied operations, because an expected SQL error aborts its current transaction. In SQL Editor, `SET LOCAL ROLE authenticated` and JWT claims simulate Data API policies. Test only on a disposable database; roll back test writes.

```sql
begin;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"A_UUID","role":"authenticated"}',true);
select auth.uid(); -- must equal A_UUID before proceeding
select count(*) from public.questions; -- bank readable
select * from public.admin_members; -- no rows for A
select * from public.study_states where user_id='B_UUID'; -- zero rows
select * from public.cp_save_state('A_UUID',0,'{}'::jsonb); -- returns one row if no existing state
select * from public.cp_save_state('A_UUID',0,'{}'::jsonb); -- zero rows: stale version
rollback;
```

With A impersonated, separately attempt each operation: inserting admin membership (permission denied), inserting a question (RLS denial), updating a question (zero rows or denied), calling `cp_admin_stats()` (permission denied), selecting/updating B's state (zero rows), inserting B's state (RLS denial), and calling `cp_save_state('B_UUID',0,'{}')` (account mismatch). Test ordinary user read own and update own, and ensure B cannot read A. Test anon role: bank readable but no state or membership access, no RPC execution.

With C impersonated, verify membership readable, question insert/update/archive allowed and `cp_admin_stats()` returns aggregate JSON. Verify hard DELETE is denied and C still cannot read A's raw `study_states`. Revoke C membership as postgres; refresh C and verify admin operations now fail at the DB even if the UI was cached. Test using the actual web app too, to confirm JWT setup and client code work together.

These checks are not automatically executed by `npm test`. They require your configured Supabase project and a real browser.
