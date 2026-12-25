# sv-tcf3

theCourseForum, rebuilt with SvelteKit. A read-heavy UVA course-review site:
SvelteKit (Svelte 5 runes, adapter-auto → SST) · Drizzle ORM + Postgres · Tailwind v4 ·
Storybook · optional **Nix dev shell** · production deployed to AWS with **SST**.

## Getting started

See [local development](docs/development.md) for the Compose stack, database seed,
and app setup. See [testing](docs/testing.md) for Playwright and the test database,
or [deployment](docs/deploy.md) for AWS.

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
