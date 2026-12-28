# Deployment

sv-tcf3 deploys to AWS with SST. Locally, docker-compose runs Postgres, Varnish (cache), and cognito-local (auth emulator), and the app runs on the host with `pnpm dev`.

## SST AWS deployment

The root `sst.config.ts` is the production AWS deployment path. It provisions a
two-AZ VPC with one SST-managed `t4g.nano` NAT instance per AZ, a private
single-AZ `db.t4g.micro` RDS PostgreSQL instance, Cognito, and the SvelteKit
Lambda app served through an SST `Router` (CloudFront) with cache-tag
invalidation enabled (see [caching.md](./caching.md#cloudfront--production)).

### Upgrading an existing stage from SST v3

SST v4 moves to the Pulumi AWS v7 provider, which needs a one-way state
migration per stage before the next deploy
([guide](https://sst.dev/docs/migrate-from-v3/)):

```sh
pnpm sst install
pnpm sst diff --stage <stage>
pnpm sst refresh --stage <stage>
pnpm sst deploy --stage <stage>
```

Do not use `--target` during the refresh. Moving the domain from the SvelteKit
component to the `Router` creates a new CloudFront distribution, so review
`sst diff` before deploying a stage that already serves traffic.

Create a disposable stage and deploy it with:

```sh
pnpm sst:deploy --stage review
```

Use the returned database endpoint (or the linked `Resource.Database` values)
to run fresh migrations. SST's Postgres component can use a local database in
`sst dev`:

```sh
pnpm sst:dev
DATABASE_URL=postgres://postgres:password@localhost:5432/local pnpm db:migrate
```

Validate the disposable URL, auth flows, and migrations before deploying the
protected production stage:

```sh
pnpm sst:deploy --stage production
# Run migrations against the production RDS before serving traffic.
DATABASE_URL='postgres://...' pnpm db:migrate
```

Production never restores `latest.dump` or runs the seed script automatically.
Deployed stages use `CACHE_PURGE_BACKEND=cloudfront`, which invalidates the
Router's CloudFront distribution by cache tag.

---

## Running the Stack

### Quick Start (Development)

```bash
# 1. Start the services and wait for Postgres
docker compose up -d --wait

# 2. Migrate from the host; seed only if you want synthetic dev data
export DATABASE_URL=postgres://tcf:tcf@localhost:5432/tcf
pnpm db:migrate
pnpm db:seed # optional; replaces existing data in seeded tables

# 3. Run the app on the host (--host so Varnish can reach it)
pnpm dev --host

# 4. Access the app
#    Direct:  http://localhost:5173
#    Varnish: http://localhost:8080
```

### Services

| Service         | Image                   | Port | Purpose                         |
| --------------- | ----------------------- | ---- | ------------------------------- |
| `db`            | postgres:18.1           | 5432 | PostgreSQL database             |
| `cognito-local` | jagregory/cognito-local | 9229 | Cognito emulator for local auth |
| `varnish`       | varnish:7.6             | 8080 | Cache layer with xkey purging   |

### Bootstrap Flow

Compose starts the services but does not modify the database. `pnpm db:migrate`
applies pending migrations, including `pg_trgm` on a fresh database. Run
`pnpm db:seed` only when you want to replace the local data with synthetic fixtures.
For a TCF2 dump, use the [dump bootstrap](../drizzle/README.md#bootstrap-procedure)
instead of migrating an empty database first.

### Cognito Setup (Post-Start)

The cognito-local service needs a pool + client + test user. After `docker compose up`:

```bash
# Run the setup script (requires aws CLI)
COGNITO_ENDPOINT=http://localhost:9229 ./scripts/cognito-local-setup.sh
```

This outputs `COGNITO_USER_POOL_ID` and `COGNITO_CLIENT_ID`. The compose.yaml uses placeholder values (`us-east-1_LOCAL` / `local-client-id`). For actual login to work, put the real values from the setup script output in your `.env`.

---

## Varnish Cache

The Varnish service sits in front of the host dev server (`host.docker.internal:5173`) on port 8080. It:

- Caches public GET requests by URL (cookies stripped for public routes).
- Tags cached objects via the `xkey` response header from the backend.
- Passes `/me`, `/api/*`, `/auth/*`, `/profile`, `/reviews/new` directly to the app.
- Honors PURGE requests with `xkey-purge` header for tag-based invalidation.
- Refuses to cache responses with `Set-Cookie` (donut-hole safety).

VCL config: `ops/varnish/default.vcl`

The app purges via:

- `CACHE_PURGE_BACKEND=varnish`
- `VARNISH_PURGE_URL=http://localhost:8080`

---

## Environment Variables

See `.env.example` for the full list. Key variables for local dev (set in `.env`):

| Variable                     | Compose Default                         | Production                          |
| ---------------------------- | --------------------------------------- | ----------------------------------- |
| `DATABASE_URL`               | `postgres://tcf:tcf@localhost:5432/tcf` | Real connection string              |
| `COGNITO_ENDPOINT`           | `http://localhost:9229`                 | _(unset — uses real AWS)_           |
| `COGNITO_USER_POOL_ID`       | `us-east-1_LOCAL`                       | Real pool ID                        |
| `COGNITO_CLIENT_ID`          | `local-client-id`                       | Real client ID                      |
| `SESSION_COOKIE_SECURE`      | `false`                                 | `true`                              |
| `CACHE_PURGE_BACKEND`        | `varnish`                               | `cloudfront` (set by SST)           |
| `CLOUDFRONT_DISTRIBUTION_ID` | _(unset)_                               | Router distribution ID (set by SST) |
| `VARNISH_PURGE_URL`          | `http://localhost:8080`                 | _(unset when using CDN)_            |

---

## Tearing Down

```bash
# Stop and remove containers + volumes
docker compose down -v
```
