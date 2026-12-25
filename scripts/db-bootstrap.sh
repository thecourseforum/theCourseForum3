#!/usr/bin/env bash
# Import a TCF2 dump into an empty database before handing off to Drizzle.
set -euo pipefail

: "${DATABASE_URL:?Set DATABASE_URL to an empty PostgreSQL database}"
DUMP_PATH="${1:-./latest.dump}"
DRIZZLE_DIR="$(cd "$(dirname "$0")/../drizzle" && pwd)"

if [[ ! -f "$DUMP_PATH" ]]; then
    echo "Dump file not found: $DUMP_PATH" >&2
    exit 1
fi

# Only these migrations are part of the legacy import. Later ones run via db:migrate.
MIGRATIONS=(0000_old_schema 0001_drop_django_infra 0002_rename_tables 0003_idiomatic_cleanup)

# Use the same file hashes and journal timestamps as drizzle-kit migrate.
JOURNAL_SQL=$(node --input-type=module - "$DRIZZLE_DIR" "${MIGRATIONS[@]}" <<'JS'
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const [dir, ...tags] = process.argv.slice(2);
const { entries } = JSON.parse(readFileSync(join(dir, "meta/_journal.json"), "utf8"));
const rows = tags.map((tag, index) => {
    const entry = entries[index];
    if (entry?.tag !== tag || !Number.isSafeInteger(entry.when)) {
        throw new Error(`Expected ${tag} at position ${index} in the Drizzle journal`);
    }
    const sql = readFileSync(join(dir, `${tag}.sql`), "utf8");
    const hash = createHash("sha256").update(sql).digest("hex");
    return `('${hash}', ${entry.when})`;
});

console.log(`
CREATE SCHEMA IF NOT EXISTS drizzle;
CREATE TABLE IF NOT EXISTS drizzle.__drizzle_migrations (
    id serial PRIMARY KEY,
    hash text NOT NULL,
    created_at bigint
);
INSERT INTO drizzle.__drizzle_migrations (hash, created_at) VALUES ${rows.join(",\n")};
`);
JS
)

PSQL=(psql -X --set=ON_ERROR_STOP=1 --quiet --single-transaction --dbname="$DATABASE_URL")

echo "[bootstrap] Creating the Django schema..."
"${PSQL[@]}" --file="$DRIZZLE_DIR/${MIGRATIONS[0]}.sql"

echo "[bootstrap] Loading $DUMP_PATH..."
pg_restore --single-transaction --data-only --no-owner --disable-triggers \
    --dbname="$DATABASE_URL" "$DUMP_PATH"

# Apply the transformations and record them together, or roll both back.
echo "[bootstrap] Transforming the schema and recording migrations..."
TRANSFORMS=()
for tag in "${MIGRATIONS[@]:1}"; do
    TRANSFORMS+=(--file="$DRIZZLE_DIR/$tag.sql")
done
"${PSQL[@]}" "${TRANSFORMS[@]}" --file=- <<< "$JOURNAL_SQL"

echo "[bootstrap] Complete. Run pnpm db:migrate to apply any newer migrations."
