# Local development

Use Node 22, Docker Compose, and the pnpm version pinned in `package.json`. If you
use `nix develop`, it supplies Node, pnpm, the Postgres client, and Playwright
browsers; skip `corepack enable`.

## Start the stack

```bash
corepack enable
pnpm install
# Copy .env.example to .env if you don't already have one.
docker compose up -d
docker compose wait migrate
pnpm db:seed # once on a fresh dev database
pnpm dev --host
```

Compose starts Postgres, Varnish, and the local Cognito emulator. Its `migrate`
job waits for healthy Postgres, runs the same `pnpm db:migrate` command as CI,
and exits. Use `docker compose logs migrate` if it fails. On later starts Drizzle
only applies migrations that haven't run yet; Compose never runs the seed. If
the app's dependencies change, use `docker compose up -d --build` to rebuild the
migration job's dependencies. New migration files are picked up without a rebuild.

`pnpm db:seed` loads synthetic development data. Re-running it **replaces** data
in the seeded tables; it is not part of an ordinary restart. Contributors do not
need a production database dump.

The app runs on the host at <http://localhost:5173>; Varnish fronts it at
<http://localhost:8080>. For working local sign-in, follow the
[Cognito emulator setup](auth.md#provisioning-a-pool--client--test-user). See
[caching](caching.md#varnish-xkey--local-docker-setup) for Varnish configuration.

## Work with Postgres directly

```bash
docker compose up -d --wait db # Postgres only; also available as pnpm db:start
pnpm db:migrate               # apply pending migrations when you want them
pnpm db:seed                  # load synthetic fixtures when you want them
```

Starting only `db` skips the migration job, so the database is available for
manual work before you apply any migrations. For local development the app and
DB commands default to `postgres://tcf:tcf@localhost:5432/tcf`. Set
`DATABASE_URL` in your shell to override the host-side target. The Compose job
always uses its own Postgres service, regardless of your shell's URL.

`docker compose down` stops the services and keeps the data. `docker compose down -v`
also **deletes** the local Postgres and Cognito volumes.
