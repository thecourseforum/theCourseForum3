#!/usr/bin/env bash
# scripts/test-db.sh — Start an ephemeral Postgres for integration tests.
#
# Usage:
#   ./scripts/test-db.sh         # start + migrate + seed, print DATABASE_URL
#   ./scripts/test-db.sh stop    # tear down the container
#
# The container is named "sv-tcf3-test-pg" so it's idempotent: re-running
# when the container already exists will reuse it (and re-seed).
#
# Requirements:
#   - docker (host)
#   - node with --experimental-strip-types (for seed script)

set -euo pipefail

CONTAINER_NAME="sv-tcf3-test-pg"
PG_PORT="${TEST_PG_PORT:-55444}"
PG_USER="tcf"
PG_PASS="tcf"
PG_DB="tcf_test"
DATABASE_URL="postgres://${PG_USER}:${PG_PASS}@localhost:${PG_PORT}/${PG_DB}"

PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

# ─── teardown ────────────────────────────────────────────────────────────────
if [[ "${1:-}" == "stop" ]]; then
    echo "[test-db] Stopping container ${CONTAINER_NAME}..."
    docker rm -f "${CONTAINER_NAME}" 2>/dev/null || true
    echo "[test-db] Done."
    exit 0
fi

# ─── start container (idempotent) ────────────────────────────────────────────
if docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo "[test-db] Container ${CONTAINER_NAME} already running on port ${PG_PORT}."
else
    # Remove stopped container if it exists
    docker rm -f "${CONTAINER_NAME}" 2>/dev/null || true
    echo "[test-db] Starting Postgres container ${CONTAINER_NAME} on port ${PG_PORT}..."
    docker run -d \
        --name "${CONTAINER_NAME}" \
        -e POSTGRES_USER="${PG_USER}" \
        -e POSTGRES_PASSWORD="${PG_PASS}" \
        -e POSTGRES_DB="${PG_DB}" \
        -p "${PG_PORT}:5432" \
        postgres:18.1-alpine \
        >/dev/null

    # Wait for PG to be ready
    echo "[test-db] Waiting for Postgres to be ready..."
    for i in $(seq 1 30); do
        if docker exec "${CONTAINER_NAME}" pg_isready -U "${PG_USER}" -d "${PG_DB}" >/dev/null 2>&1; then
            break
        fi
        if [[ $i -eq 30 ]]; then
            echo "[test-db] ERROR: Postgres did not become ready in 30 seconds." >&2
            exit 1
        fi
        sleep 1
    done
    echo "[test-db] Postgres is ready."
fi

# Helper: run psql inside the container
run_psql() {
    docker exec -i "${CONTAINER_NAME}" psql -U "${PG_USER}" -d "${PG_DB}" -q "$@"
}

# ─── enable pg_trgm extension ─────────────────────────────────────────────────
echo "[test-db] Ensuring pg_trgm extension..."
echo "CREATE EXTENSION IF NOT EXISTS pg_trgm;" | run_psql 2>/dev/null

# ─── apply migrations ─────────────────────────────────────────────────────────
echo "[test-db] Applying all migrations..."
for f in "${PROJECT_ROOT}/drizzle/0000_old_schema.sql" \
         "${PROJECT_ROOT}/drizzle/0001_drop_django_infra.sql" \
         "${PROJECT_ROOT}/drizzle/0002_rename_tables.sql" \
         "${PROJECT_ROOT}/drizzle/0003_idiomatic_cleanup.sql" \
         "${PROJECT_ROOT}/drizzle/0004_review_user_nullable.sql" \
         "${PROJECT_ROOT}/drizzle/0005_hide_duplicate_reviews.sql" \
         "${PROJECT_ROOT}/drizzle/0006_review_one_per_course_instructor.sql"; do
    echo "  -> $(basename "$f")"
    run_psql < "$f" 2>/dev/null
done

# ─── seed ──────────────────────────────────────────────────────────────────────
echo "[test-db] Running seed..."
DATABASE_URL="${DATABASE_URL}" node --experimental-strip-types "${PROJECT_ROOT}/scripts/seed.ts" 2>&1 | tail -3

echo "[test-db] Loading recency integration fixtures..."
DATABASE_URL="${DATABASE_URL}" node --experimental-strip-types "${PROJECT_ROOT}/scripts/seed-test-recency.ts"

# ─── output ────────────────────────────────────────────────────────────────────
echo ""
echo "[test-db] Ready. Export this in your shell:"
echo ""
echo "  export DATABASE_URL=\"${DATABASE_URL}\""
echo ""
