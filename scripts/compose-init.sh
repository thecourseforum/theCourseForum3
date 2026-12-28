#!/usr/bin/env bash
# =============================================================================
# compose-init.sh — Initialize DB schema + seed data for docker-compose
#
# Applies drizzle migrations (0000-0004 schema-only, no dump) then seeds
# with synthetic dev data. Idempotent — safe to re-run.
#
# Expects:
#   - DATABASE_URL env var pointing to a running Postgres
#   - psql available in PATH
#   - node available in PATH (for seed script)
# =============================================================================

set -euo pipefail

DATABASE_URL="${DATABASE_URL:?DATABASE_URL must be set}"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
DRIZZLE_DIR="$PROJECT_DIR/drizzle"

echo "=== compose-init: Database initialization ==="
echo "DATABASE_URL: ${DATABASE_URL%%@*}@***"
echo ""

# Wait for Postgres to be ready (up to 30s)
for i in $(seq 1 30); do
    if psql "$DATABASE_URL" -c "SELECT 1" > /dev/null 2>&1; then
        break
    fi
    echo "Waiting for Postgres... ($i/30)"
    sleep 1
done

# Check if migrations have already been applied (idempotent)
MIGRATED=$(psql "$DATABASE_URL" -tAc "SELECT COUNT(*) FROM __drizzle_migrations" 2>/dev/null || echo "0")
if [ "$MIGRATED" -eq "4" ]; then
    psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -1 -f "$DRIZZLE_DIR/0004_review_edits.sql" \
        -c "INSERT INTO __drizzle_migrations (hash, created_at) VALUES ('0004_review_edits', extract(epoch from now()) * 1000)"
    exit 0
fi
if [ "$MIGRATED" -ge "5" ]; then
    echo "Migrations already applied ($MIGRATED found). Skipping."
    echo "=== compose-init: Done (already initialized) ==="
    exit 0
fi

echo "[1/5] Applying 0000_old_schema.sql..."
psql "$DATABASE_URL" -f "$DRIZZLE_DIR/0000_old_schema.sql" --quiet
echo "      Done."

echo "[2/5] Applying 0001_drop_django_infra.sql..."
psql "$DATABASE_URL" -f "$DRIZZLE_DIR/0001_drop_django_infra.sql" --quiet
echo "      Done."

echo "[3/5] Applying 0002_rename_tables.sql..."
psql "$DATABASE_URL" -f "$DRIZZLE_DIR/0002_rename_tables.sql" --quiet
echo "      Done."

echo "[4/5] Applying 0003_idiomatic_cleanup.sql..."
psql "$DATABASE_URL" -f "$DRIZZLE_DIR/0003_idiomatic_cleanup.sql" --quiet
echo "      Done."

echo "[5/5] Applying 0004_review_edits.sql..."
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$DRIZZLE_DIR/0004_review_edits.sql" --quiet
echo "      Done."

# Record migrations in drizzle journal
echo ""
echo "=== Recording migrations in __drizzle_migrations ==="
psql "$DATABASE_URL" --quiet <<'SQL'
CREATE TABLE IF NOT EXISTS "__drizzle_migrations" (
    id serial PRIMARY KEY,
    hash text NOT NULL,
    created_at bigint
);
INSERT INTO "__drizzle_migrations" (hash, created_at) VALUES
    ('0000_old_schema', extract(epoch from now()) * 1000),
    ('0001_drop_django_infra', extract(epoch from now()) * 1000),
    ('0002_rename_tables', extract(epoch from now()) * 1000),
    ('0003_idiomatic_cleanup', extract(epoch from now()) * 1000),
    ('0004_review_edits', extract(epoch from now()) * 1000);
SQL
echo "      Done."

# Seed with synthetic dev data
echo ""
echo "=== Seeding with synthetic dev data ==="
cd "$PROJECT_DIR"
node --experimental-strip-types scripts/seed.ts
echo "      Done."

echo ""
echo "=== compose-init: Database initialization complete ==="
