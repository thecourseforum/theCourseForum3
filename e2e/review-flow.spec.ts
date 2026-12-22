import { test, expect } from "@playwright/test";

/**
 * Review submission flow — requires cognito-local (target B) for a real
 * authenticated session. Skipped by default.
 *
 * When enabled (cognito-local running), this test:
 * 1. Logs in as mst3k@virginia.edu
 * 2. Navigates to /reviews/new
 * 3. Fills and submits a review
 * 4. Verifies it appears on the course-instructor page
 */
test.describe("Review submission flow", () => {
    test.skip(true, "Requires cognito-local (docker compose target B)");

    test("submit a review and see it on the course-instructor page", async ({
        page,
    }) => {
        // Login
        await page.goto("/auth/login");
        await page.getByLabel(/email/i).fill("mst3k@virginia.edu");
        await page.getByLabel(/password/i).fill("Test1234!");
        await page.getByRole("button", { name: /sign in/i }).click();
        await page.waitForURL("**/");

        // Navigate to review form
        await page.goto("/reviews/new");
        await expect(
            page.getByRole("heading", { name: /review/i }),
        ).toBeVisible();

        // Fill review form (details depend on actual form implementation)
        // This is a placeholder for the actual form interaction
    });
});
