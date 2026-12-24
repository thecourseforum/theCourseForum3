# Database Migrations

## Migration Chain

| File | Purpose |
|------|---------|
| `0000_old_schema.sql` | Reproduces the exact old Django PostgreSQL schema so `pg_restore --data-only` of the production dump loads cleanly. Hand-derived from `pg_restore --schema-only` output. |
| `0001_drop_django_infra.sql` | Drops pure-Django infrastructure tables (silk_*, django_admin_log, django_content_type, django_migrations, django_session, auth_group/permission, social_auth_*, user_groups/permissions M2M). |
| `0002_rename_tables.sql` | Renames all `tcf_website_*` tables to idiomatic names (no prefix), renames sequences, PKs, unique constraints, and GIN trigram indexes. |
| `0003_idiomatic_cleanup.sql` | Drops `review.toxicity_category`/`toxicity_rating`, replaces all Django-named FK/CHECK constraints with drizzle-default names, drops ALL inherited Django indexes and rebuilds a minimal justified set. |
| `0004_review_one_per_course_instructor.sql` | Generated from `schema.ts`: partial unique index `review_user_course_instructor_uniq` on visible reviews per (user, course, instructor). |

## Bootstrap Procedure

The migrations are **not** managed by `drizzle-kit migrate` in the normal way because
the data must be loaded between migration 0000 and 0001. The bootstrap script handles this:

```bash
# From the project root, with psql and pg_restore on PATH (the Nix devshell provides both):
DATABASE_URL=postgres://user:pass@host:port/dbname ./scripts/db-bootstrap.sh /path/to/latest.dump
```

### What the script does (in order):

1. **Applies `0000_old_schema.sql`** via `psql` — creates the old Django table structure.
2. **Loads data** via `pg_restore --data-only --no-owner --disable-triggers` from the dump file.
3. **Applies `0001_drop_django_infra.sql`** via `psql` — removes Django-only tables.
4. **Applies `0002_rename_tables.sql`** via `psql` — renames tables to idiomatic names.
5. **Applies `0003_idiomatic_cleanup.sql`** via `psql` — drops toxicity columns, renames FK/CHECK constraints to drizzle-default, rebuilds indexes.
6. **Applies the remaining migrations** in order via `psql`.
7. **Records all migrations** in `__drizzle_migrations` so `drizzle-kit` considers them applied.

### Review data in tcf2 dumps

`review.user_id` is required, and a user can have only one visible review per
course-instructor. Older data that broke this was fixed in tcf2:

- **Review drive:** tcf2 used to keep reviews from people without accounts under one shared
  `reviewdrive` user. Each of those reviews now has its own placeholder user with the email
  `anon-N@tcf.reviewdrive`. These are not real people and cannot log in.

Dumps taken before these fixes still have duplicates, so building
`review_user_course_instructor_uniq` fails and the import stops. Use a newer dump.

### Why not `drizzle-kit migrate`?

Drizzle-kit applies all pending migrations sequentially. We need to interleave a data load
between migrations 0000 and 0001. The script applies migrations manually via `psql` and then
inserts records into `__drizzle_migrations` so drizzle-kit's state is consistent.

After bootstrap, any future migrations created by `drizzle-kit generate` will be applied
normally via `pnpm run db:migrate` (which runs `drizzle-kit migrate`).

`scripts/compose-init.sh` applies migrations by hand rather than through drizzle-kit, so
add each new migration's tag to `LATER_MIGRATIONS` in that script. It applies any listed
migration not yet recorded in `__drizzle_migrations`, on fresh and already-initialized
databases alike.

Dev databases seeded before `0004` contain duplicate reviews, so `0004` fails on them.
Run `docker compose down -v` and then `docker compose up` to recreate the database. This
deletes all local data in it.

## Schema Ownership

- `schema.ts` reflects the **final** migrated state (after all migrations).
- Use `pnpm run db:generate` to check for drift between schema.ts and the live DB.
- The `casing: "snake_case"` option in `drizzle.config.ts` means camelCase TS field names
  map to snake_case DB column names automatically.

## Dev Seeding

For development, you can populate the database with a small synthetic dataset instead of
loading the full production dump. This gives a browsable app with courses, instructors,
reviews, grades, and all FK relationships intact.

### Two paths to a working dev DB:

| Path | Command | Data |
|------|---------|------|
| **Lightweight (synthetic)** | `pnpm run db:seed` | ~25 courses, ~120 reviews, ~40 sections — small, deterministic, no PII |
| **Full (production dump)** | `./scripts/db-bootstrap.sh /path/to/latest.dump` | Complete production-like data (~21MB dump) |

### From-scratch dev flow (lightweight):

```bash
# 1. Start a local Postgres (or use docker compose via `pnpm run db:start`)
# 2. Apply migrations to get the idiomatic schema:
DATABASE_URL=postgres://tcf:tcf@localhost:5432/tcf pnpm run db:migrate
# 3. Seed with synthetic dev data:
DATABASE_URL=postgres://tcf:tcf@localhost:5432/tcf pnpm run db:seed
```

The seed script is **idempotent** — it truncates the tables it populates before inserting,
so re-running always produces a clean, identical state.

### Notes:
- The seed uses `TRUNCATE ... RESTART IDENTITY CASCADE` on in-scope tables only.
- Out-of-scope tables (clubs, schedules, Q&A, blogposts) are not seeded or truncated.
- The seed script reads `DATABASE_URL` from the environment (same as all other DB tooling).

## Key Design Notes

- **pg_trgm extension** is required (search backbone). 6 GIN trigram indexes are preserved.
- **"user" is a reserved word** in PostgreSQL — the table is named `users`.
- Out-of-scope tables (club, schedule, Q&A, blog) are kept with data for future re-enablement.
- The `review` table keeps its nullable `club_id` FK as an extensibility seam.
