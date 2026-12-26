# Testing

## Overview

The test suite uses **Vitest 4** with two test projects:

| Project       | Environment        | File pattern                                    | Purpose                  |
| ------------- | ------------------ | ----------------------------------------------- | ------------------------ |
| `unit`        | Node.js            | `src/lib/utils/**/*.{test,spec}.ts`             | Pure logic / utilities   |
|               |                    | `src/lib/server/**/*.{test,spec}.ts`            | Server-side logic        |
|               |                    | `src/params/**/*.{test,spec}.ts`                | Route param matchers     |
| `components`  | Browser (Chromium) | `src/lib/components/**/*.svelte.{test,spec}.ts` | Svelte component tests   |
| `integration` | Node.js            | `src/lib/server/db/**/*.integration.test.ts`    | DB query layer (real PG) |

## Running tests

```bash
pnpm test              # run unit + components (no DB required)
pnpm test:unit         # run only unit tests (fast, no browser)
pnpm test:components   # run only component tests (Playwright Chromium)
pnpm test:integration  # run DB integration tests (requires test-db.sh)
pnpm test:watch        # interactive watch mode
```

## Chromium setup

Component tests run in a **real Chromium browser** driven by Playwright.
`src/lib/components/test-setup.ts` loads `app.css` for all of them, so test files
don't need to import it.

Without Nix, download the browser once after `pnpm install`:

```bash
pnpm exec playwright install chromium
```

With Nix, `nix develop` provides the browser instead — no download happens. This is
configured via two environment variables set in `flake.nix`:

```
PLAYWRIGHT_BROWSERS_PATH=/nix/store/...-playwright-browsers
PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1
```

### Version pin (Nix)

For the Nix-provided browser to launch, the npm `playwright` and `@playwright/test` packages
**must exactly match** the nixpkgs `playwright-driver` version. Currently both are pinned to **1.60.0**.

To check the Nix version:

```bash
nix eval nixpkgs#playwright-driver.version
```

To bump: update `playwright` and `@playwright/test` in `package.json` to match the new
nixpkgs version, then `pnpm install`. If the revision numbers don't match, the browser
won't launch.

## File naming convention

- `*.svelte.test.ts` (or `.spec.ts`) — component tests, picked up by the `components`
  project (runs in browser via Playwright).
- `*.test.ts` (or `.spec.ts`) anywhere else — unit tests, picked up by the `unit`
  project (runs in Node).

## Component test pattern

Uses `vitest-browser-svelte` for rendering + `vitest/browser` locators for assertions.

```ts
import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import MyComponent from "./MyComponent.svelte";

describe("MyComponent", () => {
    it("renders correctly", async () => {
        const screen = await render(MyComponent, {
            someProp: "value",
        });

        // Locator-based assertion (preferred)
        await expect
            .element(page.getByText("expected text"))
            .toBeInTheDocument();

        // DOM-based assertion (for class checks, etc.)
        const el = screen.container.querySelector(".my-class");
        expect(el).not.toBeNull();
    });
});
```

### Components with `children` (Snippet)

Svelte 5 components that accept a `children` snippet cannot receive children directly
via `render()`. Create a thin test wrapper:

```svelte
<!-- MyComponentTestWrapper.svelte -->
<script lang="ts">
    import MyComponent from "./MyComponent.svelte";
    let { text = "", variant = "default" }: { text: string; variant?: string } =
        $props();
</script>

<MyComponent {variant}>
    {text}
</MyComponent>
```

Then test the wrapper:

```ts
import MyComponentTestWrapper from "./MyComponentTestWrapper.svelte";

const screen = await render(MyComponentTestWrapper, {
    text: "Hello",
    variant: "primary",
});
```

## Unit test pattern

Standard Vitest in Node — no browser, no Svelte compilation.

```ts
import { describe, it, expect } from "vitest";
import { myFunction } from "./my-module";

describe("myFunction", () => {
    it("does the thing", () => {
        expect(myFunction(input)).toBe(expectedOutput);
    });
});
```

## Caveats

- **`$app/*` imports**: Component tests currently resolve `$lib` via the alias in
  `vitest.config.ts`. However, `$app/stores`, `$app/navigation`, etc. are SvelteKit
  runtime modules that don't exist in the vitest browser context. Avoid testing
  components that import from `$app/*` directly, or mock those modules in the vitest
  config if needed.
- **CSS/Tailwind**: Tailwind classes are available in component tests (the Tailwind Vite
  plugin runs), but computed styles won't match production (no full CSS in the test
  browser). Test class names, not computed styles.
- **Headless**: All browser tests run headless. To debug visually, temporarily set
  `headless: false` in `vitest.config.ts`.

## Integration tests (database query layer)

The third vitest project `integration` runs queries against a real ephemeral Postgres
seeded with deterministic fixture data. This catches formula drift, aggregation bugs,
and search index regressions.

| Project       | Environment | File pattern                                 | Purpose                     |
| ------------- | ----------- | -------------------------------------------- | --------------------------- |
| `integration` | Node.js     | `src/lib/server/db/**/*.integration.test.ts` | Query layer against real DB |

### Running integration tests

```bash
# 1. Start the ephemeral test database (docker required):
./scripts/test-db.sh

# 2. Export the connection string it prints:
export DATABASE_URL="postgres://tcf:tcf@localhost:55444/tcf_test"

# 3. Run integration tests:
pnpm test:integration

# 4. Tear down when done:
./scripts/test-db.sh stop
```

The `test-db.sh` script is idempotent: re-running it when the container exists
re-seeds the database. The seed is deterministic so test assertions use exact values.

### How it works

- `scripts/test-db.sh` starts a Postgres container, applies migrations 0000-0003
  via `docker exec psql`, runs the base seed, then loads test-only recency fixtures.
- The integration vitest project aliases `$env/dynamic/private` to a mock that reads
  `DATABASE_URL` from `process.env`, allowing the real query modules to execute.
- A `globalSetup` file verifies DB connectivity before tests run.
- The `*.integration.test.ts` suffix ensures these files are excluded from the
  `unit` project (which would fail without a DB).

### Note on `pnpm test`

The default `pnpm test` runs only `unit` + `components` projects. Integration tests
are opt-in via `pnpm test:integration` because they require docker and a running DB.

## End-to-end tests (Playwright)

Full browser e2e tests using `@playwright/test` against the built SvelteKit app
with a real seeded Postgres database.

### Running e2e tests

```bash
# Prerequisites: pnpm build (produces build/index.js) + docker available
pnpm build
pnpm test:e2e          # run all e2e specs
pnpm test:e2e:ui       # interactive Playwright UI mode
```

The test suite automatically:

1. Starts an ephemeral Postgres container (port 55444), applies migrations, and seeds.
2. Launches `node build/index.js` on port 4173.
3. Runs specs against the live app.
4. Tears down the DB container on completion.

### Target environment

**Option (A): Built node server + ephemeral seeded PG** (default, used by `pnpm test:e2e`).
No Varnish or cognito-local — tests exercise the app's own cache headers and public
read paths. The login page renders and is tested for form behavior, but a live
login round-trip requires cognito-local (see below).

### Browser: Playwright Chromium

Same as component tests — `pnpm exec playwright install chromium` without Nix, or the
Nix devshell's `PLAYWRIGHT_BROWSERS_PATH` bundle (pinned 1.60.0, no download) with Nix.

### Spec files and coverage

| Spec file                       | Flows tested                                                                                    |
| ------------------------------- | ----------------------------------------------------------------------------------------------- |
| `e2e/home.spec.ts`              | Landing page, hero search, nav header, footer                                                   |
| `e2e/browse-and-course.spec.ts` | Browse schools, subject listing, course page, course-instructor page (reviews, ratings, grades) |
| `e2e/search.spec.ts`            | Search page, course results, instructor results (tab switch), result links                      |
| `e2e/donut-hole-cache.spec.ts`  | Public Cache-Control + Cache-Tag + xkey headers, anonymous state, /api/me private/no-store      |
| `e2e/auth.spec.ts`              | Login page rendering, form validation, forgot/signup links                                      |
| `e2e/review-flow.spec.ts`       | (Skipped) Review submission — requires cognito-local                                            |

### Flows requiring cognito-local (skipped by default)

- Live login round-trip (`auth.spec.ts` skipped test)
- Review submission flow (`review-flow.spec.ts`)

To test these, use the full docker-compose stack (target B) with cognito-local
running and the app's `COGNITO_ENDPOINT` pointing to it.

### Note on `pnpm test`

The default `pnpm test` runs only unit + component tests. E2e tests are opt-in
via `pnpm test:e2e` because they require docker, a build step, and are heavier.

## Future phases (TODO)

- **CI integration**: Run the e2e test scripts in CI after
  `pnpm exec playwright install --with-deps chromium`, with docker accessible.
