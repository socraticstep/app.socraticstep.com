# Security

## What is stored

| Data | Where | Who can read it |
| --- | --- | --- |
| Game progress | Browser `localStorage`; cloud copy in `saves` when signed in | The player; staff through the portal |
| Account | Supabase Auth; `profiles` (display name, email) | The player; staff |
| Leaderboard times and names | `race_times` | Everyone |
| Play statistics | `play_sessions`, `game_events`: a random visitor id, device class, frame rate, map position, no names | Staff |
| Error reports | `client_errors`: message and stack with query strings and email addresses removed | Staff |
| Feedback | `feedback` | Staff |

Players can delete their cloud data or their whole account from the Account app; `delete_my_account()` removes the auth user and everything that cascades from it. Statistics follow Global Privacy Control and an opt-out in Settings.

## Keys

- The Supabase **publishable key** is in the browser bundle by design. It grants nothing on its own: every table has row-level security, and guests can only read races and leaderboards.
- The Supabase **service role key** is never used by the game, the portal or the functions, and must never be added to this repo or to a `VITE_` variable.
- `VERCEL_TOKEN` lives only in Vercel's environment settings. `api/vercel.ts` uses it after checking the caller's Supabase session and staff role.
- Alert channel links and the Resend key are stored in `alert_channels`, readable by owners only, and never sent back to the portal in full.

## Permissions

All permissions are enforced in Postgres:

- Row-level security on every table in `public`.
- Staff checks through `is_admin()` and `is_owner()`, which read `admins` for the signed-in user.
- Functions that need more rights than the caller are `security definer` with an empty `search_path`, check the caller themselves, and are revoked from `public` and `anon` unless guests need them.
- The game writes statistics, errors and feedback only through validating, rate-limited functions.
- Every staff change is written to `admin_log` by a trigger.

The portal is only an interface: a modified portal cannot do more than the database allows.

## Headers

`vercel.json` sets on every page: `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options`, and a `Permissions-Policy` that turns off the camera, microphone, geolocation and payment. The portal and API also send `X-Robots-Tag: noindex`.

Planned: a Content Security Policy, first in report-only mode, once the two inline scripts in `index.html` (error buffer and loader) move to hashed files.

## Dependencies

Dependencies are pinned to exact versions and installed with `npm ci` from the lock file. Run `npm audit` before a release. Third-party code and models are listed with their licences in `CREDITS.md`.

## Reporting a problem

Email the project owner or use the in-game Feedback button marked as a bug. Do not open a public issue for a security problem.
