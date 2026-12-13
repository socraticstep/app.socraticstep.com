# Stacks City

A 3D open-world city game that runs in the browser. You pick a character, a car and a home, then drive, walk or ride the city's buses, metro, maglev, ferry and flights, earn credits from jobs and races, and keep out of trouble with the traffic police.

Play it at https://play.socraticstep.com. Staff use the portal at https://play.socraticstep.com/admin.

[![CI](https://github.com/socraticstep/app.socraticstep.com/actions/workflows/ci.yml/badge.svg)](https://github.com/socraticstep/app.socraticstep.com/actions/workflows/ci.yml)

## Stack

| Part | Choice |
| --- | --- |
| 3D engine | Three.js 0.186 (WebGL 2), bundled from npm |
| Language | TypeScript 6 in strict mode; the original engine is being split into typed modules |
| Build | Vite 8: two pages (game and staff portal), hashed bundles, code split by feature |
| Backend | Supabase: Postgres with row-level security, Auth, pg_cron and pg_net alerts |
| Hosting | Vercel: static site, two TypeScript functions in `api/`, preview deploy for every branch |
| Tests | Vitest (unit and a game boot test in jsdom), Playwright in real Chromium in CI |
| Quality | ESLint (typescript-eslint), Prettier, GitHub Actions |

Why each was chosen is in [docs/adr](docs/adr).

## Quick start

You need Node.js 22.12 or newer.

```bash
npm ci
npm run dev        # http://localhost:5173 (game), /admin.html (portal)
```

The game talks to the live Supabase project by default with its public key. To use another project, copy `.env.example` to `.env.local` and fill it in.

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serves `dist/` on port 4173 |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |
| `npm run format` | Prettier, writes changes |
| `npm test` | Unit tests |
| `npm run test:smoke` | Boots the real engine in jsdom and plays a little |
| `npm run test:e2e` | Browser tests (run `npx playwright install chromium` once) |
| `npm run verify` | Everything CI runs before the browser tests |

## Project layout

```
index.html              game page shell: loader and markup, loads src/game/main.ts
admin.html              staff portal shell, loads src/admin/main.ts
src/game/               the game
  main.ts               entry: styles and engine
  engine.js             the original engine core, shrinking as modules move out
  core/                 typed engine services (render sharpness, ...)
  rules/                typed game rules (fines, points, suspension, ...)
  save/                 save format: checks, export codes, imports
  data/                 motion-capture packs (loaded on demand)
  styles/game.css
src/cloud/cloud.js      sign-in, cloud saves, leaderboards, statistics, errors, gifts, feedback
src/admin/              staff portal
src/shared/             config, version and database types used by every part
api/                    Vercel functions: health check and staff hosting tools
public/                 static assets served as is: people, vehicles, town, icons, licences
supabase/migrations/    every database change, in order
tests/unit, tests/smoke, tests/e2e
tools/vehicles/         offline generator for the vehicle fleet
docs/                   architecture, decisions, operations
```

## Documentation

- [Architecture](docs/architecture.md): how the game, portal, functions and database fit together
- [Decisions](docs/adr): why this stack
- [Setup](docs/setup.md): local development, environment, database
- [Deploy and release](docs/deploy.md): previews, production, versioning, rollback
- [Runbook](docs/runbook.md): what to do when something breaks
- [Security](docs/security.md): data, keys, row security, headers
- [Saves](docs/saves.md): save format and compatibility rules
- [Features](docs/features.md): controls and everything in the city
- [Contributing](CONTRIBUTING.md) and [Changelog](CHANGELOG.md)

## Credits

Stacks City is an original game: its design, names, map and art were made for it. See [CREDITS.md](CREDITS.md) for the libraries, models, font and open-source projects behind it.
