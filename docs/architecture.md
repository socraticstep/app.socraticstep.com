# Architecture

Stacks City is a static web game with a thin backend. Everything a player does runs in their browser; the backend stores what must outlive the browser (accounts, cloud saves, leaderboards) and what the staff need (statistics, errors, feedback, moderation).

```
             Browser                                   Vercel                         Supabase
 ┌──────────────────────────────┐        ┌───────────────────────────┐     ┌────────────────────────────┐
 │ index.html  → src/game       │ static │ dist/ (CDN, hashed assets)│     │ Auth (Google, GitHub,      │
 │   engine.js + typed modules  │◀──────▶│                           │     │       email link or code)  │
 │   three (WebGL 2)            │        │ api/health.ts  (public)   │◀───▶│ Postgres + row security    │
 │   src/cloud ─────────────────┼────────┼───────────────────────────┼────▶│  saves, races, profiles,   │
 │ admin.html  → src/admin      │        │ api/vercel.ts  (staff)    │     │  ops tables, RPC functions │
 │   supabase-js ───────────────┼────────┼───────────────────────────┼────▶│ pg_cron + pg_net alerts ───┼──▶ Slack,
 └──────────────────────────────┘        └───────────────────────────┘     └────────────────────────────┘   Discord,
                                                                                                             email
```

## The game (`src/game`)

`main.ts` loads the styles and `engine.js`. The engine builds the city procedurally at start (roads, buildings, trees, traffic lanes, transit lines), then runs one animation loop for driving, walking, people, traffic, transit, sound and the interface.

Heavy parts load only when needed: the motion-capture packs (`data/anim_*.js`), the 3D people (`public/people/*.glb`), the cloud code (`src/cloud`) and supabase-js. Three.js and supabase-js are separate bundles so a game update does not make returning players download them again.

### Strangler migration

The engine began as one 4,600-line script inside `index.html`. Rewriting it in one go would have risked every feature at once, so it is being moved piece by piece:

1. A piece of logic with clear inputs and outputs is moved into a typed module under `src/game/<area>/`.
2. The module gets unit tests in `tests/unit`.
3. `engine.js` imports it and the old code is deleted.
4. The boot smoke test and the browser tests prove the game still starts and plays.

Done so far: save format (`save/schema.ts`), render sharpness (`core/sharpness.ts`), traffic fines and licence points (`rules/offences.ts`), play time, rent days and unpaid fines (`rules/life.ts`), respray, impound and the unpaid-fines warrant (`rules/police.ts`), race rivals and pay by place (`rules/races.ts`), taxi and bus pay and missions (`rules/work.ts`). Next in line: settings store, economy (prices, pay, rent), device helpers, then the simulation systems (traffic, transit, people) behind interfaces so they can move to a web worker.

Rules for the migration:

- New code is TypeScript. `engine.js` only shrinks.
- A module never reaches into engine globals; the engine passes what it needs.
- Behaviour stays the same unless a change is intended and noted in the changelog.

### State and saves

The game state lives in one `STATS` object that is saved to `localStorage` in three slots (`stacks-city`, `stacks-city-1`, `stacks-city-2`). Every save passes through `sanitizeSave` before it is stored, exported or sent to the cloud, so a broken or edited save can never crash the game. See [saves.md](saves.md).

### Frame budget

The sharpness controller lowers the pixel ratio in 0.25 steps when frames take longer than 27 ms (40 ms in battery saver) and raises it again after three quick windows. Phones draw fewer people and vehicles (10 skinned people and about 50 vehicles, against 28 and 120 on desktop). Shadows, reflections and wet roads are desktop only.

## The staff portal (`src/admin`)

A separate page and bundle. It signs in with Supabase Auth and reads only through row security and `security definer` functions that check `is_admin()` or `is_owner()`. The portal holds no secret: a moderator cannot do more than the database allows them.

## Server functions (`api/`)

- `health.ts`: public. Reports the build and whether the database answers. Used by the alerts job and uptime checks.
- `vercel.ts`: staff only. Checks the caller's Supabase session and staff role, then reads deployments and Web Analytics with the `VERCEL_TOKEN` environment variable. Rollback is owner only.

## Database (`supabase/`)

Every change is a migration in `supabase/migrations`, applied in name order. `src/shared/db.types.ts` holds the types generated from the live schema. Main groups:

| Area | Tables | Who can read |
| --- | --- | --- |
| Players | `profiles`, `saves` | the player |
| Leaderboards | `races`, `race_times` | everyone; players write their own, guarded by a trigger |
| Moderation | `admins`, `bans`, `announcements`, `game_settings`, `admin_log` | staff; settings flagged public are readable by the game |
| Operations | `play_sessions`, `game_events`, `client_errors`, `feedback`, `gifts`, `gift_claims` | staff; the game writes only through functions |
| Alerts | `alert_channels`, `alerts_log`, `alert_state` | owners |

The game never writes operations tables directly. It calls `track_start`, `track_pulse`, `report_error` and `send_feedback`, which validate and rate limit.

## Shared code (`src/shared`)

- `version.js`: the build name (`v39`), shown in the game, sent with statistics and reported by `/api/health`.
- `config.ts`: Supabase URL and public key, overridable with `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY`.
- `db.types.ts`: database types.
