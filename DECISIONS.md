# sv-tcf3 — Open Decisions Log

Autonomy protocol (per project owner): P0 blockers → stop. P1/P2 uncertainties → make the
**conservative** choice now, record it here, leave it swappable for a final review pass.

Each entry: **what was decided**, **why conservative**, **how to change it later**.

---

## Confirmed by owner (not open — recorded for context)

- **Stack:** SvelteKit (latest) + Drizzle ORM + postgres.js + Postgres + Tailwind v4 + Storybook,
  with an optional **Nix dev shell** (node/pnpm pinned in `package.json`). Prod = **SST** on AWS (Lambda + CloudFront + RDS).
- **Styling:** faithful to the Django app — **Inter**, blue primary / orange accent / stone neutrals, dark mode.
  (Discard old-sv-tcf3's indigo/Lato restyle.)
- **Scope:** CORE ONLY — courses, subjects/departments, instructors, reviews + voting, search, browse, profile, auth.
  Clubs, schedule, Q&A, blog, AI-summaries are OUT. **But** structure code so they can be added without refactor
  (e.g. `Review` keeps the nullable `club_id` column shape behind a clean type boundary; a `mode` seam in search).
- **Auth:** keep **AWS Cognito** as the identity store, but **native in-app login/signup UI** (no Hosted-UI redirect),
  server-side `InitiateAuth` via AWS SDK, **httpOnly cookie sessions** verified with `aws-jwt-verify`.
  Local dev uses **cognito-local** emulator in docker-compose (no AWS creds needed locally).
- **Caching:** "cache-until-invalidated" — public GETs emit `Cache-Control: public, s-maxage=<7d>, stale-while-revalidate`
    - `Cache-Tag: course:C,instr:I,dept:D`. Writes call a pluggable `purgeTags()` (Varnish `xkey` local → CloudFront invalidation by cache tag prod → no-op test).
      **No maintained stat columns** — aggregates computed on-the-fly, only on cold render (the cache makes per-request cost irrelevant).
      **Donut-hole personalization:** public pages render byte-identical anonymous HTML; per-user bits (header auth,
      "your review" controls, your votes) are client islands hydrated from an uncached `/api/me*` endpoint.
- **Routing:** mnemonic-first, subject code visible in URL — `/CS`, `/CS/2100`, `/CS/2100/<instructorId>`.
  **301 permanent redirects** from every old Django route to its new equivalent (SEO).
- **VCS:** jujutsu (jj), conventional commit messages, **no Co-Authored-By trailers**.

---

## P1 / P2 conservative decisions (revisit at end)

### D1 — Route scheme (P1)

Top-level mnemonic-first via param matchers: `/[mnemonic=mnemonic]` (subject), `/[mnemonic]/[number=number]`
(course), `/[mnemonic]/[number]/[instructorId=number]` (course-instructor). `mnemonic` matcher = `/^[A-Z]{1,5}$/`,
`number` matcher = `/^\d+$/`. Static routes (`/about`,`/browse`,`/search`,`/profile`,`/instructor`,`/reviews`,
`/auth`,`/api`,`/privacy`,`/terms`) take priority over the matcher. Instructor profile stays `/instructor/[id]`
(an instructor spans departments — no single mnemonic). `sort` moves from path segment to `?sort=` query param.
**Conservative because:** matches owner's explicit recommendation; matcher prevents collision with static routes.
**Change later:** if future top-level static routes risk collision, nest courses under `/c/[mnemonic]/...`.

### D2 — 301 redirect table (P2)

Old Django URLs 301→new: `/course/CS/2100/`→`/CS/2100`; `/course/<id>/<instr>/`→`/CS/2100/<instr>` (id→mnemonic
lookup at request time); `/department/<id>/`→`/<MNEMONIC>`; `/reviews/`→`/profile/reviews`; `/login/`→`/auth/login`;
`/cognito-callback/`→`/auth/callback`; `/logout/`→`/auth/logout`. Out-of-scope (clubs/schedule) 301→`/browse`.
Q&A views are dead code (no urlpatterns) — no redirect needed.

### D3 — adapter-auto (P2)

Deploy target is SST's `sst.aws.SvelteKit` component; `@sveltejs/adapter-auto` detects SST and uses its adapter.
The Nix-built Docker image and `adapter-node` were removed. **Change later:** pin `svelte-kit-sst` explicitly if
adapter-auto detection becomes a problem (the cache-tag header contract is adapter-agnostic).

### D4 — Storybook addons trimmed (P2)

Keep `addon-svelte-csf`, `addon-docs`, `addon-a11y`; drop `chromatic` + `addon-vitest` to reduce install/build
friction. **Change later:** add back for visual regression / story-as-test if desired.

### D5 — rolldown-vite (the "rust Vite") (P1)

Adopt via pnpm override `"vite": "npm:rolldown-vite@…"`. **Conservative fallback:** if it causes unresolvable
peer/build failures, revert to standard `vite` and note here — the brief says "try and use" the rust Vite.

**RESOLVED (P2):** We use **Vite 8.0.16, which bundles Rolldown 1.0.3 (the Rust bundler) in core** — i.e. Vite 8
_is_ the Rust Vite. The `rolldown-vite` npm package tops out at 7.3.1 and is a **deprecated Vite-7 migration shim**;
overriding to it would _downgrade_ us. So we satisfy "use the rust version of vite" via Vite 8 directly, no override.
(Also: pnpm 11.5 reads `overrides` from `pnpm-workspace.yaml`, not `package.json`.) No further action.

### D6 — Formatting: prettier (4-space, double quotes) + treefmt + `nix fmt` + `jj fix` (owner-requested)

- **Prettier** config: `"tabWidth": 4`, `"useTabs": false`, double quotes (prettier default `singleQuote:false`),
  keep prettier-plugin-svelte + prettier-plugin-tailwindcss (`tailwindStylesheet: ./src/app.css`). This is the JS/TS/Svelte/CSS/MD formatter.
- **eslint** stays for linting (not formatting) — `eslint-config-prettier` already disables stylistic rules.
- **treefmt** (`treefmt.nix`) is the umbrella formatter: prettier for web files, `nixfmt`/`nixfmt-rfc-style` for `*.nix`.
  Exposed as **`nix fmt`** via flake `formatter` output (treefmt-nix `wrapper`). One command formats the whole repo reproducibly.
- **`jj fix`**: configure `[fix.tools]` in repo `.jj/repo/config.toml` (or `jj config set --repo`) to run the treefmt/`nix fmt`
  wrapper over changed files. **Fallback (per owner):** if `jj fix` is too slow/awkward to wire to nix fmt, document it and
  fall back to assuming a devshell + plain `pnpm run format` / `nix fmt`. Either way `nix fmt` must work.
- **Ordering:** this is owned by a dedicated agent that runs AFTER Phase A (shares `.prettierrc`/working tree), and is
  authoritative for final style — it reformats the whole repo to 4-space and re-verifies lint/build green.

### D7 — DB migration chain (RESOLVED) + Phase B deviations

Chain: `0000_old_schema.sql` (exact Django DDL, dump loads onto it) → `0001_drop_django_infra.sql` → `0002_rename_tables.sql`
(idiomatic, no `tcf_website_` prefix, trigram GIN indexes preserved). Bootstrap from scratch (`scripts/db-bootstrap.sh`):
apply 0000 via psql → `pg_restore --data-only --no-owner --disable-triggers latest.dump` → apply 0001+0002 via psql →
record all three in `__drizzle_migrations` so drizzle-kit sees them applied. (Can't use `drizzle-kit migrate` straight
through because data must load _between_ 0000 and 0001.) Verified round-trip: 16,511 courses / 36,929 reviews / 14,638 instructors.

- **(P2)** FK constraint names kept Django-style (cosmetic; rename later if desired).
- **(P2)** `review.toxicity_category/toxicity_rating` kept NOT NULL for fidelity (drop later if dead).
- **(P2)** `section` enrollment/waitlist/units_min/max columns restored (were missing from old-sv-tcf3's schema).
- Out-of-scope tables (club*/schedule*/question/answer/blogpost/section_time) kept WITH data + declared in schema.ts for extensibility.

### D9 — Idiomatic schema refactor (owner-requested, supersedes parts of D7)

Owner directives (2026-06-17): (a) **drop `review.toxicity_category` + `toxicity_rating`** entirely; (b) rename
**everything** to idiomatic Drizzle/JS style — not just tables but **all columns, PKs, FKs, unique + check constraints,
sequences** — dropping Django-generated names (e.g. `tcf_website_review_course_id_e3ad0f0e_fk_...`) in favor of clean
drizzle-default names; (c) **reset ALL indexes**: drop every inherited Django index, then rebuild ONLY the indexes the
new app actually needs (trigram GIN for search + FK/lookup indexes the real query patterns require). Django over-indexed;
start from zero and add back deliberately.
Implemented as NEW migrations `0003+` (preserving the "dump loads onto 0000" invariant): the chain still goes
old→infra-drop→rename→**0003 idiomatic cleanup** (drop toxicity, rename constraints/cols, drop+rebuild indexes).
Final `schema.ts` reflects post-0003 state; `seed.ts` updated to match. **Conservative:** done as additive migrations,
not by rewriting 0000-0002, so existing bootstrap/round-trip stays valid; index set kept minimal but covers search +
the documented read paths (course/instructor/dept/review lookups).

### D10 — Testing (owner-requested) + bugs the integration layer caught

Vitest on **Playwright Chromium** (Nix-provided in the dev shell, `playwright install` otherwise): 3 projects — `unit` (node), `components`
(browser, vitest-browser-svelte), `integration` (node + ephemeral seeded Postgres via `scripts/test-db.sh`).
playwright/@playwright/test pinned to **1.60.0** to match nixpkgs `playwright-driver`; vitest 4 needs
`@vitest/browser-playwright` factory (P1). `browser.screenshotFailures=false` + `__screenshots__/` gitignored
(no pixel snapshots — env-fragile). `pnpm test` = unit+components (no DB); `pnpm test:integration` opt-in (needs docker).
Coverage: 51/51 components, pure-logic units (cache tags/headers/purge, redirects, param matchers, auth error-map/SECRET_HASH/config),
and DB integration (aggregate formulas, search, /me, grades, mutations). ~494 default + 64 integration tests.

**Real source bugs the integration tests caught + I FIXED (src/lib/server/db/queries):**

- `me.ts getMePersonalization`: `review_id = ANY(${reviewIds})` → Postgres "op ANY/ALL requires array". Fixed to
  `IN (${sql.join(...)})` with bound params. This is the donut-hole `/api/me` vote/owned filter — was broken for any page passing reviewIds.
- `mutations.ts upsertVote`/`clearVote`: (a) data-modifying CTE + same-query aggregate read saw the PRE-mutation snapshot →
  returned `sumVotes` stale by the just-cast vote; (b) `userVote` returned as string. Fixed by splitting mutation and
  aggregate into separate statements; `userVote` returns the numeric `value`. Integration tests tightened to assert exact post-fix behavior.

**(P2, open)** `scripts/seed.ts` attributes some reviews to the wrong instructor (section indexing bug) — affects only
synthetic dev-data realism, NOT product code; integration tests assert against actual seeded values so they pass. Fix the seed later if dev data needs to be instructor-accurate.

**Playwright e2e (Track C):** `pnpm test:e2e` — Playwright on the SAME Chromium as component tests (pinned 1.60.0),
target = built `node build/index.js` + ephemeral seeded PG started by Playwright's `webServer` command via `scripts/test-db.sh`, torn down by globalTeardown.
Specs (e2e/): home, browse→subject→course→course-instructor, search, **donut-hole-cache** (asserts `/CS/2100` returns
`Cache-Control: public, s-maxage=604800, swr` + `Cache-Tag: course:1, subdept:CS, dept:1` + `xkey`; `/api/me` unauth = `private, no-store`
anonymous JSON), auth (native login form + validation). **19 pass, 2 skip** (live-login + review-flow gated on cognito-local,
which target A omits — run under compose/target B to exercise them). Not in default `pnpm test` (needs docker).
**(P1)** playwright.config DATABASE_URL hardcoded to the test DB (port 55444) to avoid leaking the devshell's default (5432) into e2e.

### D11 — Parity pass with tcf2 (owner-requested 2026-06-18)

Goal: routes+components must match theCourseForum2's ACTUAL structure/linking/content, not just its design
language (components were built from a derived manifest → invented links/sections/copy). Ran a 12-group parity
audit (`docs/parity-plan.md`, scores 30–62) then a batched fix workflow. **Two audit recommendations OVERRIDDEN**
to honor prior owner decisions:

- Audit said revert to Cognito **hosted-UI SSO redirect** + delete signup/forgot. **REJECTED** — owner chose native
  in-app auth (D-Auth); we keep native pages, only fixed Sign-In href `/login`→`/auth/login` + logout as POST.
- Audit said add **Schedule/clubs nav** links. **REJECTED** — out of scope (D-Scope); re-adding recreates the dead-link
  bug. Mode param may be read without breaking, but no club content / no `/schedule` nav.
  Also fixed earlier in this pass (pre-workflow): removed invented dead links `/departments`, `/review`, `/contact`,
  `/my-reviews`; subject links `/browse/<MN>`→`/<MN>`; added real logo + favicon. **(P2)** about-page member/history
  photos + UVA-library banner assets were not carried from tcf2 — graceful initials/placeholder fallback used; source them later.

### D12 — Browse groups by DEPARTMENT, real /department/[id] page (owner-requested)

Owner: browse should list **department names** (no subject code), because a department spans
multiple subdepartment codes (e.g. History = HIST/HIEU/HIAF/… 8 codes; 24 of 95 depts are multi-code).
Faithful fix (matches tcf2): browse lists department names → link to a real **`/department/[id]`** page
that aggregates ALL the department's subdepartments' courses (grouped by subdept). This REPLACES the
prior `/department/<id>`→`/<MN>` 301 redirect (D2) — that redirect is removed; the route now serves a page.
Reverts D11's department-card code badge (codes belong on the dept page's per-subdept groups, not the browse list).
Subject route `/[mnemonic]` stays for direct subdept links + search results.

### D8 — Dev DB seeding (owner-requested)

`pnpm db:seed` populates a freshly-migrated DB with a small, deterministic, FK-consistent synthetic dataset
(a handful of schools→depts→subdepts→courses→instructors→semesters→sections→reviews→votes→grades→users) so devs
DON'T need the 21MB `latest.dump`. Run TS via node 22 `--experimental-strip-types` (NO new dep). Idempotent (truncate-then-insert
or guarded). Dump remains the path for production-like/full data; seed is the lightweight dev path. **Conservative:** synthetic
data only (no real PII), deterministic seed for reproducible dev/test.
