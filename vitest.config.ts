import tailwindcss from "@tailwindcss/vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";

export default defineConfig({
    plugins: [tailwindcss(), svelte()],
    resolve: {
        alias: {
            $lib: new URL("./src/lib", import.meta.url).pathname,
        },
    },
    test: {
        projects: [
            {
                extends: true,
                test: {
                    name: "unit",
                    environment: "node",
                    include: [
                        "src/lib/utils/**/*.{test,spec}.ts",
                        "src/lib/server/**/*.{test,spec}.ts",
                        "src/params/**/*.{test,spec}.ts",
                        "src/functions/**/*.{test,spec}.ts",
                    ],
                    exclude: ["**/*.integration.test.ts"],
                },
            },
            {
                extends: true,
                resolve: {
                    alias: {
                        $lib: new URL("./src/lib", import.meta.url).pathname,
                        "$app/navigation": new URL(
                            "./src/lib/__mocks__/app-navigation.ts",
                            import.meta.url,
                        ).pathname,
                    },
                },
                optimizeDeps: { exclude: ["@lucide/svelte"] },
                test: {
                    name: "components",
                    include: ["src/lib/components/**/*.svelte.{test,spec}.ts"],
                    setupFiles: ["src/lib/components/test-setup.ts"],
                    browser: {
                        enabled: true,
                        provider: playwright(),
                        headless: true,
                        // Don't persist screenshots on failure: they are
                        // environment-fragile (fonts/rendering) and we assert
                        // behavior via locators, not pixels.
                        screenshotFailures: false,
                        instances: [{ browser: "chromium" }],
                    },
                },
            },
            {
                extends: true,
                resolve: {
                    alias: {
                        $lib: new URL("./src/lib", import.meta.url).pathname,
                        "$env/dynamic/private": new URL(
                            "./src/lib/server/db/env-mock.ts",
                            import.meta.url,
                        ).pathname,
                    },
                },
                test: {
                    name: "integration",
                    environment: "node",
                    include: ["src/lib/server/db/**/*.integration.test.ts"],
                    globalSetup: ["src/lib/server/db/integration.setup.ts"],
                    fileParallelism: false,
                },
            },
        ],
    },
});
