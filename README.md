# CivilPass PH 2.0

Free independent Philippine Civil Service Exam reviewer. React 18 + Vite + Tailwind CSS 3 + Supabase Auth/PostgreSQL + native IndexedDB + PWA. No paid API, server, ads or subscription required. Free hosting and database quotas apply. Original 2,162-item bank preserved byte-for-byte from v1, including generated practice variations; not official CSC exam items and not independently validated.

## 1. Quick start (guest mode)

Install Node.js 22 LTS (or a newer supported LTS) and VS Code. Extract the ZIP and open the project folder in VS Code. In Terminal:

```sh
npm install
npm run dev
```

Open the localhost URL shown by Vite (usually http://localhost:5173). Internet access is required for npm install. Without environment variables, guest mode works with the bundled bank and IndexedDB. Existing v1 localStorage progress migrates into the guest workspace if this is the same browser origin and no v2 guest workspace exists. Alternatively, export a v1 backup and import it through Settings.

## 2. Create your Supabase project

1. Sign in to https://supabase.com/dashboard and create a new free project. Store the database password securely; the React app does not need it.
2. Open SQL Editor. Paste and run `supabase/01_schema.sql` once in a fresh project. This creates the tables, functions, constraints and RLS policies. If you have already created tables with these names, do not run blindly; reconcile the schema first.
3. In a new SQL query paste and run `supabase/02_seed_questions.sql`. It imports all 2,162 existing questions, preserving the IDs and exact text. It uses ON CONFLICT DO NOTHING, so rerunning does not overwrite admin edits. If the editor cannot accept the whole script, run the INSERT batches individually (omit the outer BEGIN/COMMIT when splitting). Verify `select category,count(*) from public.questions group by category order by category;` returns analytical 656, clerical 170, general 46, numerical 1080, verbal 210 on a fresh database.
4. In the Supabase project Connect dialog or Settings > API Keys, copy the Project URL and the publishable key (legacy anon key also works). Never copy a secret key or service-role key into a browser app.
5. Copy `.env.example` to `.env.local` and replace the placeholders:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

Restart `npm run dev` after editing the environment. `.env.local` is gitignored. The publishable key is intentionally included in the browser build; RLS, not secrecy of this key, protects data.

## 3. Authentication and admin setup

In Supabase Authentication > Providers, enable Email/password authentication. Set the minimum password length to at least 8 in the Supabase Authentication password security settings so the requirement is enforced by the server as well as the app. Keep email confirmation enabled for a public app. In Authentication > URL Configuration, set Site URL to the intended deployed HTTPS URL, and add `http://localhost:5173/` and your exact production URL as permitted redirects. Password recovery and signup confirmation return to the current app URL. If using `npm run preview`, add `http://localhost:4173/` for testing. The default Supabase email sender is for testing and has delivery/rate/recipient limits; configure an appropriate SMTP provider before public launch. No paid email service is bundled.

Open CivilPass PH > Account & sync > Create account, then confirm the email and sign in. For local private testing you may create a confirmed account via Supabase Auth's dashboard instead. Never turn off confirmation for public registration just to bypass email limits.

To make yourself an administrator, open `supabase/03_make_admin.sql`, replace the example email with the confirmed account email and run it in SQL Editor. Refresh the app or sign out/in. The Admin dashboard appears in the side menu on authorized online sessions. Admin access is stored in `admin_members`, never editable by users themselves. To revoke access, delete the corresponding membership in SQL Editor.

## 4. Reviewer features

- Professional and Subprofessional subject sets, topic/difficulty filters, instant explanations, timed app-defined 150-item mock tests (fewer if categories lack enough active questions), navigator and deadline persistence.
- Study lessons, countdown, daily targets, progress charts, recent 150 sessions, bookmarks, mistake practice, JSON backup and restore, light/dark modes.
- Account sign-in/signup/password recovery, guest mode, optional copy of guest progress into a signed-in account (explicit replacement), per-account local workspace and cloud sync.
- Admin dashboard, category breakdown, aggregate accounts/synced users/retained sessions, search, category filters, pagination, create, read, edit, archive and restore. Deletion is a soft archive: archived items are removed from new practice but remain available for historical references. Admin editing is online only; timestamps are checked before updates to avoid stale writes.
- App-defined practice score is not an official CSC rating. Because the question bank and correct answers must be available offline, all questions and answers are public; this app is not an anti-cheat or certified assessment system.

## 5. Architecture and sync behavior

| Storage | Data |
| --- | --- |
| Supabase Auth | Account identities and authentication |
| `admin_members` | Explicit administrator allowlist |
| `questions` | Question content, four choices, correct choice (0-based), category, topic, difficulty, reference, archive flag |
| `study_states` | One versioned JSONB snapshot per account containing progress, history, bookmarks, mistakes, preferences, daily counts and unfinished session |
| IndexedDB | Cached server bank, separate guest/account snapshots, version and dirty flag |
| Service worker cache | Built static application shell and assets, including the original offline bank |

The original app already uses a single study state; v2 keeps that shape rather than introducing many relational tables. This is intentionally a lightweight prototype. The user state is personal and client-reported; no authoritative exam grades. The state snapshot is capped at 12 MB per database row, and history to 150 sessions. For many heavy users, full snapshots can consume database/egress quotas; normalize into separate attempt/bookmark tables and implement per-record sync for production scale. Check the free-tier limits at https://supabase.com/pricing and https://pages.cloudflare.com/.

On startup/reconnect and manual refresh, the client downloads the bank in ordered 500-row pages, including archived questions, and stores it in IndexedDB. When no server is configured or reachable, the bundled or cached bank is used. New quizzes store snapshots of the selected questions, so subsequent edits do not change grading or answer review. Legacy v1 attempts without snapshots use the current bank for historical explanations.

Guest progress remains local. Signed-in progress is persisted in IndexedDB immediately/asynchronously and synced after a short debounce, on reconnect and periodically (30 seconds while the app is open). The `cp_save_state` RPC performs compare-and-swap against the server version and checks the calling user's ID. A conflicting remote version is not overwritten automatically; the user must select either the cloud or device copy. Export a backup before resolving conflicts. This version does not merge two simultaneous sessions or sync in the background when the app is closed. Use one tab per device; concurrent tabs sharing the same IndexedDB workspace are not fully coordinated. The offline workspace is usable with the previously cached account, but initial signup/sign-in, admin changes and cloud sync need internet. If session refresh expires, reconnect and sign in again. Sign out online to switch accounts. Unencrypted browser storage is device-local, not an access-control boundary against someone using the same browser profile. Do not use a shared browser for sensitive data.

## 6. Security and RLS

See `supabase/01_schema.sql`. All exposed application tables have RLS. Guests and ordinary accounts can read the educational bank. Only allowlisted admin accounts can create or update question rows; no browser role can hard-delete questions or change administrator membership. Users can read and write only their own state. The sync RPC is security invoker and checks the caller's identity; its row policies still apply. The aggregate stats RPC is security definer with a fixed empty search path and explicit administrator check; it returns counts only. The browser uses a publishable key, not a privileged key. Admin UI visibility is not the authorization boundary. Browser users can manipulate their own scores (expected for a practice app). For real public use, review policy tests, email abuse/rate limiting, privacy notice, deletion/retention, hosting security and resource quotas.

## 7. Test and build

```sh
npm test
npm run build
npm run preview
```

The tests check the question bank, scoring, mock selection, date calculation, sync decisions and conflicts, snapshots, state validation and exact seed IDs. The build runs Vite and generates a content-hashed service worker. No external API requests are cached by the service worker; cloud data lives in account-scoped IndexedDB instead. Production build and actual browser/Supabase integration were not run in the packaging environment because registry DNS and live project credentials were unavailable. Complete `supabase/04_manual_test.md` on your own project before publishing.

## 8. Deploy free as a PWA

Set `.env.local` before building. `npm run build` produces `dist`. In Cloudflare Workers & Pages, create a Pages project via Direct Upload and upload the **dist** folder. The HTTPS `pages.dev` subdomain is enough. For Git deployment use build command `npm run build`, output directory `dist`, and configure the two VITE environment variables in the host's build settings. Set Supabase Auth Site URL and redirect URLs to your published address.

Open the HTTPS website in Chrome on Android. Wait for the header to indicate Offline ready, then use the browser menu > Install app / Add to Home screen. iOS: Safari Share > Add to Home Screen. Service workers require HTTPS or localhost; ordinary LAN HTTP is not enough. Test offline with a production build, not `npm run dev`. Reopen/reload after deploying an update to use the new cached app. No Play Store fee is needed for a PWA.

## 9. File map

```
src/main.jsx          Reviewer UI, existing features
src/account.jsx       Authentication, workspace and sync controller
src/admin.jsx         Admin dashboard, CRUD/archive UI
src/supabase.js       Supabase client and paginated bank fetch
src/idb.js            Native IndexedDB transactions
src/sync-core.mjs     Pure conflict/version logic
src/storage.js       Backup validation and v1 migration helper
src/questions.json    Original 2,162 questions
src/core.mjs          Sampling, scoring, timers and progress
src/lessons.js        Study guide and references
supabase/01_schema.sql       Schema, grants, RLS, functions
supabase/02_seed_questions.sql All original question inserts
supabase/03_make_admin.sql   Admin bootstrap
supabase/04_manual_test.md   Integration/security checklist
scripts/core.test.mjs        Original tests
scripts/sync.test.mjs        New tests
scripts/build-sw.mjs         Production PWA cache generator
scripts/generate-bank.mjs    Original optional question generator
.env.example                Environment variable template
```

Do not regenerate the original bank unless you intend to revise its contents; the included SQL seed is tied to the preserved version. CivilPass PH is not affiliated with or endorsed by the Philippine Civil Service Commission.
