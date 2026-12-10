# Questionnaire

## Configure Supabase

The app in this directory uses Supabase to load, create, and delete surveys. The
separate `survey-app/` directory is still the Vite starter and does not use
Supabase.

1. Create a Supabase project, then copy `questionnaire/.env.example` to
   `questionnaire/.env.local`.
2. In the Supabase project settings, set `VITE_SUPABASE_URL` to the Project URL
   and `VITE_SUPABASE_PUBLISHABLE_KEY` to the publishable key. These values are
   required; do not use a `service_role` key in this browser app.
3. Open the Supabase SQL Editor and run
   [`supabase/migrations/20261210163500_create_polls.sql`](./supabase/migrations/20261210163500_create_polls.sql).
4. From this directory, run `npm install` and `npm run dev`. Restart the dev
   server after changing `.env.local`.

The migration enables public read, create, and delete access to polls, matching
the current app behavior. Anyone with access to the app can view, add, or delete
surveys. Do not use this policy for private or sensitive survey data.
