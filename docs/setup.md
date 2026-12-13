# Setup

## Requirements

- Node.js 22.12 or newer (`.nvmrc` pins 22)
- npm 10 or newer
- For browser tests only: `npx playwright install chromium`

## First run

```bash
npm ci
npm run dev
```

- Game: http://localhost:5173
- Staff portal: http://localhost:5173/admin.html (in production the address is `/admin`)

The dev server reloads on save. The engine rebuilds the city on reload, so changes to `engine.js` take a few seconds to show.

## Environment

Nothing is required: the defaults point at the production Supabase project with its public key, which row security makes safe to ship. To work against another project, copy `.env.example` to `.env.local`:

| Variable | Used by | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | game, portal | Supabase project address |
| `VITE_SUPABASE_KEY` | game, portal | Supabase publishable (anon) key |
| `SUPABASE_URL` | `api/` | Same project, for the functions |
| `SUPABASE_PUBLISHABLE_KEY` | `api/` | Same key, for the functions |
| `VERCEL_TOKEN` | `api/vercel.ts` | Read deployments and analytics, roll back. Set in Vercel only, never in the repo |
| `VERCEL_PROJECT_ID` | `api/vercel.ts` | Defaults to the production project |

`VITE_` variables end up in the browser bundle. Never put a secret in one.

## Database

Migrations live in `supabase/migrations` and are applied in name order. With the Supabase CLI:

```bash
npx supabase link --project-ref <ref>
npx supabase db push            # apply new migrations
npx supabase gen types typescript --project-id <ref> > src/shared/db.types.ts
npx prettier --write src/shared/db.types.ts
```

For a local database, `npx supabase start` then `npx supabase db reset` builds it from the migrations. The alerts migration needs the `pg_cron` and `pg_net` extensions, which the local stack includes.

Writing a migration:

- One change per file, named `YYYYMMDDHHMMSS_what_it_does.sql`.
- Every new table gets row-level security in the same migration.
- Functions use `security definer` only when they must, always with `set search_path = ''`, and revoke `execute` from `public` and `anon` unless guests need them.
- Run `get_advisors` (Supabase dashboard > Advisors) after applying and fix any new warning.

## Editor

Install the ESLint and Prettier extensions; the repo's settings format on save. `engine.js`, `src/admin/main.js` and `src/cloud/cloud.js` are not type checked yet (`// @ts-nocheck`); new code goes in typed modules.

## Vehicle fleet

`tools/vehicles` generates `public/vehicles/fleet.bin` and its textures offline. See its README. The game reads the files as they are; there is no need to run the generator for normal work.
