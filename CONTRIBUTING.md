# Contributing

## Workflow

1. Branch from `main`. Vercel makes a preview for every push and CI runs on it.
2. Keep each change small and focused. Behaviour changes go in `CHANGELOG.md` under "Unreleased".
3. Before pushing, run `npm run verify` (types, lint, formatting, unit and boot tests, build, asset check).
4. Merge only when CI is green and the preview has been played.

## Code

- New code is TypeScript in a module under `src/`. `src/game/engine.js` only shrinks: when you touch a piece of it, consider moving that piece out (see "Strangler migration" in `docs/architecture.md`).
- A module takes what it needs as arguments; it does not read engine globals.
- Every typed module has unit tests in `tests/unit`.
- No framework in the game loop; keep per-frame work allocation-free.
- Assets go in `public/` and are referenced by relative paths. Add their licence to `CREDITS.md` and the folder's `LICENSE.txt`.
- Database changes are migrations in `supabase/migrations` with row-level security in the same file; regenerate `src/shared/db.types.ts` afterwards.

## Design

The game's design, names, map and art are original. Use other games only as references for kinds of mechanics, never their names, characters, art, music or levels. Credit every licensed source in `CREDITS.md`.

## Commits

Write the first line as what the change does, in plain words ("Move fines into a typed module"). Mention the version when a commit is a release.
