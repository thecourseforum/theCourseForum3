/**
 * Playwright globalTeardown — removes the disposable test database container.
 */

import { execSync } from "node:child_process";
import { resolve } from "node:path";

export default async function globalTeardown() {
    const projectRoot = resolve(import.meta.dirname, "..");
    const testDbScript = resolve(projectRoot, "scripts/test-db.sh");

    console.log("[e2e:globalTeardown] Stopping test database...");

    try {
        execSync(`bash "${testDbScript}" stop`, {
            cwd: projectRoot,
            encoding: "utf-8",
            timeout: 15_000,
        });
    } catch {
        // Non-fatal — container may already be stopped
        console.warn(
            "[e2e:globalTeardown] Container already stopped or not found.",
        );
    }

    console.log("[e2e:globalTeardown] Done.");
}
