# Database Migrations

## Migration Chain

| File | Purpose |
|------|---------|
| `0000_old_schema.sql` | Reproduces the Django PostgreSQL schema for `pg_restore --data-only`, including the semester-grade table from Django migration `0030`. Dumps at `0028`/`0029` leave that table empty. |
| `0001_drop_django_infra.sql` | Drops pure-Django infrastructure tables (silk_*, django_admin_log, django_content_type, django_migrations, django_session, auth_group/permission, social_auth_*, user_groups/permissions M2M). |
| `0002_rename_tables.sql` | Renames all `tcf_website_*` tables to idiomatic names (no prefix), including `course_instructor_semester_grade`; renames sequences, key constraints, and lookup indexes. |
| `0003_idiomatic_cleanup.sql` | Drops `review.toxicity_category`/`toxicity_rating`, cleans up Django constraints and indexes, and applies Django `0029`'s Data Science catalog repair after restore. |

These edits apply to fresh databases. Databases that already recorded these migrations
need a fresh bootstrap or a separate forward migration; `db:migrate` will not rerun them.

## Bootstrap Procedure

For a TCF2 dump, the data must be loaded between `0000` and `0001`. Use the
bootstrap script against an empty database:

```bash
# Requires Node, psql, and pg_restore:
DATABASE_URL=postgres://user:pass@host:port/dbname ./scripts/db-bootstrap.sh /path/to/latest.dump
```

### What the script does (in order):

1. **Applies `0000_old_schema.sql`** via `psql` — creates the old Django table structure.
2. **Loads data** via `pg_restore --data-only --no-owner --disable-triggers` from the dump file.
3. **Applies `0001`–`0003`** — drops Django-only tables, renames application tables,
   cleans up the schema, and moves `DS` under the School of Data Science without changing its ID.
4. **Records `0000`–`0003`** in `drizzle.__drizzle_migrations` with the hashes and
   timestamps Drizzle expects, in the same transaction as step 3.

Run `pnpm db:migrate` afterward to apply any newer migrations. Older versions of
`db-bootstrap.sh` and `compose-init.sh` wrote to `public.__drizzle_migrations`;
Drizzle does not recognize that table. For disposable databases initialized that
way, start with a fresh database rather than running `db:migrate` over them.

## Schema Ownership

- `schema.ts` reflects the **final** migrated state (post-0003 idiomatic cleanup).
- Use `pnpm run db:generate` to check for drift between schema.ts and the live DB.
- The `casing: "snake_case"` option in `drizzle.config.ts` means camelCase TS field names
  map to snake_case DB column names automatically.

## Dev Seeding

Follow the [local development guide](../docs/development.md) to start Postgres,
apply migrations, and load the deterministic synthetic dataset. The seed replaces
existing data using `TRUNCATE ... RESTART IDENTITY CASCADE`.

## Key Design Notes

- **pg_trgm extension** is required (search backbone). 6 GIN trigram indexes are preserved.
- **"user" is a reserved word** in PostgreSQL — the table is named `users`.
- Out-of-scope tables (club, schedule, Q&A, blog) are kept with data for future re-enablement.
- The `review` table keeps its nullable `club_id` FK as an extensibility seam.
