# sv-tcf3

theCourseForum, rebuilt with SvelteKit. A read-heavy UVA course-review site:
SvelteKit (Svelte 5 runes, adapter-auto → SST) · Drizzle ORM + Postgres · Tailwind v4 ·
Storybook · optional **Nix dev shell** · production deployed to AWS with **SST**.

## Quick start

Requires Node 22 and Docker. pnpm is pinned via `packageManager` in `package.json`.

```bash
corepack enable             # provides the pinned pnpm
pnpm install
pnpm exec playwright install  # browsers for e2e tests
docker compose up -d --wait db # local Postgres
export DATABASE_URL=postgres://tcf:tcf@localhost:5432/tcf
pnpm run db:migrate            # apply pending migrations
pnpm run db:seed               # optional; replaces local data with synthetic fixtures
pnpm run dev                # http://localhost:5173
pnpm run storybook          # component library, http://localhost:6006
```

`pnpm run format` formats the repo (prettier 4-space/double-quote).

### Nix users

`nix develop` provides node 22, pnpm 11, the Postgres client, docker-compose, and Nix-built Playwright browsers
(skip `corepack enable` and `playwright install`). `nix fmt` also runs nixfmt via treefmt; `jj fix` runs the same
formatters on changed files.

## Run the full stack (Postgres + Varnish + cognito-local, app on the host)

```bash
docker compose up -d --wait # Postgres, Varnish, cognito-local
pnpm run db:migrate         # with DATABASE_URL set as above
pnpm run dev --host         # app on :5173, behind Varnish on :8080
```

See [`docs/deploy.md`](docs/deploy.md).

## How it's organized

- `src/lib/components/<area>/` — 51 components (ui, ratings, catalog, reviews, layout, landing, about, account),
  each with co-located `*.stories.svelte` (multiple stories). Built bottom-up: leaf primitives → compositions → pages.
- `src/lib/server/db/` — Drizzle schema + `queries/` (read) + migrations in `drizzle/`.
- `src/lib/server/auth/` — native Cognito auth (no Hosted-UI redirect); `src/lib/server/cache/` — cache-tag + purge layer.
- `src/routes/` — mnemonic-first routes (`/CS`, `/CS/2100`, `/CS/2100/<instructorId>`), `/api/*` writes, `/api/me`
  donut-hole endpoint, native `/auth/*` pages. `hooks.server.ts` populates the session + 301-redirects every old Django URL.

## Architecture notes (the interesting bits)

- **Cache-until-invalidated**: public pages render anonymous HTML + emit `Cache-Control: public, s-maxage` +
  `Cache-Tag`/`xkey` headers; a shared cache (Varnish locally → CDN in prod) serves one render to everyone. Writes
  call `purgeTags()` to evict exactly the affected pages. No denormalized stat columns — aggregates run on the rare cold render.
- **Donut-hole personalization**: per-user bits (your name, your votes, "your review") hydrate client-side from the
  uncached `/api/me`, so the cached HTML is identical for every visitor. A non-httpOnly `logged_in` hint cookie avoids a flash.
- **Migrations**: `0000` reproduces the old Django schema so `latest.dump` loads onto it; `0001–0003` transform it into
  the idiomatic schema (drizzle-default names, minimal index set incl. pg_trgm GIN search indexes). See `drizzle/README.md`.

## Docs

[`design-tokens.md`](docs/design-tokens.md) · [`routes.md`](docs/routes.md) · [`component-build-manifest.md`](docs/component-build-manifest.md) ·
[`auth.md`](docs/auth.md) · [`caching.md`](docs/caching.md) · [`deploy.md`](docs/deploy.md) · [`formatting.md`](docs/formatting.md) ·
[`DECISIONS.md`](DECISIONS.md) (every P1/P2 decision + how to change it).

## Scope

Core: courses, subjects/departments, instructors, reviews + voting, search, browse, profile, auth. Clubs, schedule
builder, Q&A, blog, and AI summaries are **out of scope** but their tables + data are preserved and the code is
structured to add them without a refactor.
