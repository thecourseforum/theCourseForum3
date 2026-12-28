#!/usr/bin/env bash
# Start a fresh disposable database for integration or Playwright tests.
# Run with `stop` to remove it without starting a replacement.
set -euo pipefail

cd "$(dirname "$0")/.."

CONTAINER_NAME=sv-tcf3-test-pg
PG_PORT="${TEST_PG_PORT:-55444}"
export DATABASE_URL="postgres://tcf:tcf@127.0.0.1:${PG_PORT}/tcf_test"

remove_container() {
    docker rm -f "$CONTAINER_NAME" >/dev/null 2>&1 || true
}

remove_container
if [[ "${1:-}" == "stop" ]]; then
    exit 0
fi

echo "[test-db] Starting Postgres on port ${PG_PORT}..."
docker run -d --rm --name "$CONTAINER_NAME" \
    -e POSTGRES_USER=tcf -e POSTGRES_PASSWORD=tcf -e POSTGRES_DB=tcf_test \
    -p "127.0.0.1:${PG_PORT}:5432" postgres:18.1-alpine >/dev/null
trap remove_container EXIT

for attempt in {1..30}; do
    # Use TCP so the entrypoint's temporary init server doesn't count as ready.
    if docker exec "$CONTAINER_NAME" pg_isready -h 127.0.0.1 -U tcf -d tcf_test >/dev/null 2>&1; then
        break
    fi
    if [[ "$attempt" == 30 ]]; then
        echo "[test-db] Postgres did not become ready in 30 seconds." >&2
        exit 1
    fi
    sleep 1
done

pnpm db:migrate
pnpm db:seed
node --experimental-strip-types scripts/seed-test-recency.ts

trap - EXIT
printf '\n[test-db] Ready. Export this in your shell:\nexport DATABASE_URL="%s"\n' "$DATABASE_URL"
