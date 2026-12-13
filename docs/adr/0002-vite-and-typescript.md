# 0002: Vite and TypeScript, migrated step by step

Date: 2026-12-13. Status: accepted.

## Context

The game was one 740 KB HTML file with its styles and a 4,600-line script inline, no build, no types and no tests. Every change risked something unrelated, nothing was cached between versions, and supabase-js was a vendored copy.

## Decision

- Vite 8 builds two pages (game and portal) with hashed, separately cached bundles.
- TypeScript 6 in strict mode with `noUncheckedIndexedAccess`. TypeScript 7 is not used yet because typescript-eslint supports up to 6.0.
- The engine moves to typed modules one piece at a time (the "strangler" approach in [architecture.md](../architecture.md)), each with tests, instead of a big-bang rewrite.

## Why

- Vite is the standard for plain TypeScript web apps, needs almost no configuration, and its dev server keeps the game's start time short.
- Strict types catch the class of bugs the game has had (undefined lookups, wrong save fields).
- A gradual move keeps the game shippable after every step; a rewrite would freeze features and risk losing behaviour players rely on.

## Turned down

- A rewrite from scratch: too risky for the amount of tuned behaviour.
- Webpack or Rollup directly: more configuration for the same result.
- Keeping no build: no caching between versions, no types, no tree shaking.
