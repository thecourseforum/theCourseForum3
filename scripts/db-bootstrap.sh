#!/usr/bin/env bash
# =============================================================================
# db-bootstrap.sh — Bootstrap the TCF database from a Django dump
#
# Usage:
#   DATABASE_URL=postgres://user:pass@host:port/db ./scripts/db-bootstrap.sh [/path/to/latest.dump]
#
# Requires: psql, pg_restore (available in the Nix devshell)
# =============================================================================

set -euo pipefail

DATABASE_URL="${DATABASE_URL:?DATABASE_URL must be set (e.g. postgres://tcf:tcf@localhost:55432/tcf)}"
DUMP_PATH="${1:-./latest.dump}"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
DRIZZLE_DIR="$PROJECT_DIR/drizzle"

if [ ! -f "$DUMP_PATH" ]; then
    echo "ERROR: Dump file not found at $DUMP_PATH"
    echo "Usage: $0 [/path/to/latest.dump]"
    exit 1
fi

echo "=== TCF Database Bootstrap ==="
echo "DATABASE_URL: ${DATABASE_URL%%@*}@***"
echo "DUMP_PATH:    $DUMP_PATH"
echo ""

# Step 1: Apply 0000_old_schema.sql (creates the old Django schema structure)
echo "[1/4] Applying 0000_old_schema.sql (old Django schema)..."
psql "$DATABASE_URL" -f "$DRIZZLE_DIR/0000_old_schema.sql" --quiet
echo "      Done."

# Step 2: Load data from the dump (data-only, no ownership, triggers disabled)
echo "[2/4] Loading data from dump (pg_restore --data-only)..."
pg_restore --data-only --no-owner --disable-triggers -d "$DATABASE_URL" "$DUMP_PATH"
echo "      Done."

# Step 3: Apply transformation migrations (drop infra, rename tables, idiomatic cleanup)
echo "[3/5] Applying 0001_drop_django_infra.sql..."
psql "$DATABASE_URL" -f "$DRIZZLE_DIR/0001_drop_django_infra.sql" --quiet
echo "      Done."

echo "[4/5] Applying 0002_rename_tables.sql..."
psql "$DATABASE_URL" -f "$DRIZZLE_DIR/0002_rename_tables.sql" --quiet
echo "      Done."

echo "[5/5] Applying 0003_idiomatic_cleanup.sql..."
psql "$DATABASE_URL" -f "$DRIZZLE_DIR/0003_idiomatic_cleanup.sql" --quiet
echo "      Done."

# 0004-0006: let review.user_id be null, hide legacy duplicates, then add the
# unique index. ON_ERROR_STOP stops before anything is recorded if one fails.
for tag in 0004_review_user_nullable 0005_hide_duplicate_reviews 0006_review_one_per_course_instructor; do
    echo "Applying $tag.sql..."
    psql "$DATABASE_URL" -v ON_ERROR_STOP=1 --single-transaction --quiet \
        -f "$DRIZZLE_DIR/$tag.sql"
    echo "      Done."
done

# Step 6: Record migrations in drizzle's journal table so drizzle-kit knows they're applied
echo ""
echo "=== Recording migrations in __drizzle_migrations ==="
psql "$DATABASE_URL" --quiet <<'SQL'
CREATE TABLE IF NOT EXISTS "__drizzle_migrations" (
    id serial PRIMARY KEY,
    hash text NOT NULL,
    created_at bigint
);
-- Insert records for each applied migration (hash = filename, created_at = epoch ms)
INSERT INTO "__drizzle_migrations" (hash, created_at) VALUES
    ('0000_old_schema', extract(epoch from now()) * 1000),
    ('0001_drop_django_infra', extract(epoch from now()) * 1000),
    ('0002_rename_tables', extract(epoch from now()) * 1000),
    ('0003_idiomatic_cleanup', extract(epoch from now()) * 1000),
    ('0004_review_user_nullable', extract(epoch from now()) * 1000),
    ('0005_hide_duplicate_reviews', extract(epoch from now()) * 1000),
    ('0006_review_one_per_course_instructor', extract(epoch from now()) * 1000);
SQL
echo "      Done."

echo ""
echo "=== Bootstrap complete ==="
echo "Verify with: psql \$DATABASE_URL -c \"SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename;\""
