# Database

`migrations/` holds every change to the production database (project `phtxoqiumgrdwxfjiwsp`), in the order it was applied. All but the last were applied through the migration tool and match `supabase_migrations.schema_migrations`; `20261213100000_v31_alerts.sql` was run by hand in the SQL Editor and is safe to run again.

See `docs/setup.md` for applying migrations and regenerating types, and `docs/architecture.md` for what the tables are for.
