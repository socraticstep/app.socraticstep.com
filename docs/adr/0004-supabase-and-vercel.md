# 0004: Keep Supabase and Vercel

Date: 2026-12-13. Status: accepted.

## Context

The backend holds accounts, three cloud save slots per player, leaderboards, staff moderation, statistics, error reports, feedback and alerts. Hosting serves a static site and two small functions.

## Decision

Keep Supabase (Postgres, Auth, pg_cron, pg_net) and Vercel. Put every database change in `supabase/migrations` and keep generated types in `src/shared/db.types.ts`.

## Why

- Row-level security puts every permission in the database, so neither the game nor the portal can be tricked into doing more than allowed, and no server code is needed for most features.
- Postgres functions validate and rate limit everything the game writes.
- Vercel gives a preview for every branch, instant rollback, analytics and edge caching for a static site at no extra work.

## Turned down

- A custom Node or Go game server: needed only for real-time multiplayer or server-checked credits. When those come, add a dedicated real-time service (for example Colyseus or Supabase Realtime) next to this, not instead of it.
- Firebase: weaker relational queries for leaderboards and the staff portal.
