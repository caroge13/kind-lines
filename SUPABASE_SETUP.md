# Supabase setup for Kind Lines

Kind Lines uses the Supabase **Free** plan only: anonymous auth, Postgres, and Row-Level Security. No Edge Functions, Realtime, or paid add-ons are required.

## 1. Create a project

1. Open [https://supabase.com/dashboard](https://supabase.com/dashboard) and sign in.
2. Click **New project**.
3. Choose the Free plan, pick a name and database password, and wait for the project to finish starting.

## 2. Enable anonymous sign-in

1. In the project, open **Authentication**.
2. Open **Sign In / Providers** (sometimes labeled **Providers**).
3. Turn **Anonymous sign-ins** on.
4. Save if the dashboard asks you to.

Email/password accounts are not required for Milestone 3.

## 3. Allow the local app URL

1. Open **Authentication → URL Configuration**.
2. Set **Site URL** to `http://localhost:5173`.
3. Add `http://localhost:5173` under **Redirect URLs** if it is not already listed.
4. Save.

If you later deploy the app, add that public URL as well.

## 4. Create the database schema

1. Open **SQL Editor**.
2. Click **New query**.
3. Paste the full contents of `supabase/migrations/20261221_milestone3_shared_worlds.sql`.
4. Click **Run**.
5. Confirm the result is successful. The script creates tables, Row-Level Security policies, and the secure functions the app calls.

If a previous run failed, paste the updated file and run it again. The script is written so a retry can finish setup. If you need to start over completely, create a new project or drop the Kind Lines tables first.

## 4b. Add the Milestone 6 shop schema

If the Milestone 3 schema is already in place:

1. Open **SQL Editor**.
2. Click **New query**.
3. Paste the full contents of `supabase/migrations/20261221_milestone6_shop_decorations.sql`.
4. Click **Run**.
5. Refresh Kind Lines. The garden shop needs this migration before purchases or placement can save.

The Milestone 6 script is also safe to re-run.

## 4c. Add the Milestone 7 shop and inventory updates

If the Milestone 6 schema is already in place:

1. Open **SQL Editor**.
2. Click **New query**.
3. Paste the full contents of `supabase/migrations/20261223_milestone7_inventory_shop.sql`.
4. Click **Run**.
5. Refresh Kind Lines. The expanded shop and permanent item deletion need this migration.

The Milestone 7 script is also safe to re-run.

## 4d. Add the Milestone 7 reflection bonus

If kindness logging already works:

1. Open **SQL Editor**.
2. Click **New query**.
3. Paste the full contents of `supabase/migrations/20261223_milestone7_reflection_bonus.sql`.
4. Click **Run**.
5. Refresh Kind Lines. Notes then earn 50% more seeds. Past logs keep their original rewards.

The reflection-bonus script is also safe to re-run.

## 5. Copy the public API keys

1. Open **Project Settings → API**.
2. Copy the **Project URL**, which looks like `https://your-project.supabase.co`. Do not use the REST URL that ends in `/rest/v1`.
3. Copy the **anon** / **public** key.
4. Do **not** copy the `service_role` key into this app.

## 6. Add local environment variables

In the project root, create a `.env` file:

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Use `.env.example` as the template. `.env` is gitignored.

## 7. Start the app

```bash
npm install
npm run dev
```

Open `http://localhost:5173/`. After a successful setup you should see nickname and avatar onboarding instead of the old local meadow.

## What stays private

- The browser only receives the public anon key.
- Seed balances are readable only by their owner.
- Invite tokens can be read by members of that meadow. A valid token can reveal the meadow name before joining, and nothing else.
- Kindness logs, notes, and memberships are limited to members of the same world.
