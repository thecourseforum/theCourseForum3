import { defineConfig, devices } from "@playwright/test";

/**
 * Playwright e2e configuration — Track C.
 *
 * Target environment: (A) Built node server + ephemeral seeded PG.
 * Browser: Nix-provided Chromium via PLAYWRIGHT_BROWSERS_PATH (no downloads).
 *
 * Playwright starts the test DB before launching the built app. It stops the
 * app after the tests, and globalTeardown removes the DB container.
 *
 * Prerequisites:
 *   1. `pnpm build` (produces build/index.js)
 *   2. Docker available (for ephemeral Postgres container)
 */
export default defineConfig({
    testDir: "./e2e",
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? 1 : undefined,
    reporter: [["list"], ["html", { open: "never" }]],

    globalTeardown: "./e2e/global-teardown.ts",

    use: {
        baseURL: "http://localhost:4173",
        trace: "on-first-retry",
        screenshot: "only-on-failure",
    },

    projects: [
        {
            name: "chromium",
            use: { ...devices["Desktop Chrome"] },
        },
    ],

    webServer: {
        command: "bash scripts/test-db.sh && exec node build/index.js",
        port: 4173,
        reuseExistingServer: !process.env.CI,
        env: {
            // Inherit full parent env (PATH, HOME, docker, etc.) and override app-specific vars
            ...process.env,
            PORT: "4173",
            HOST: "0.0.0.0",
            NODE_ENV: "production",
            // Always use the test DB — override any DATABASE_URL from devshell
            DATABASE_URL: `postgres://tcf:tcf@127.0.0.1:${process.env.TEST_PG_PORT || "55444"}/tcf_test`,
            // Auth env — dummy values so the app boots without real Cognito.
            COGNITO_USER_POOL_ID: "us-east-1_LOCAL",
            COGNITO_CLIENT_ID: "local-client-id",
            COGNITO_REGION: "us-east-1",
            SESSION_COOKIE_SECURE: "false",
        },
        stdout: "pipe",
        stderr: "pipe",
        timeout: 60_000,
    },
});
