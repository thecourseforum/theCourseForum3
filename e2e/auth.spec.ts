import { test, expect } from "@playwright/test";

test.describe("Auth login page", () => {
    test("renders the native login form (not a redirect)", async ({ page }) => {
        await page.goto("/auth/login");

        // Should show the sign-in heading
        await expect(
            page.getByRole("heading", { name: /sign in/i }),
        ).toBeVisible();

        // Should have email and password inputs
        await expect(page.getByLabel(/email/i)).toBeVisible();
        await expect(page.getByLabel(/password/i)).toBeVisible();

        // Should have a submit button
        await expect(
            page.getByRole("button", { name: /sign in/i }),
        ).toBeVisible();
    });

    test("form requires email field (HTML5 validation)", async ({ page }) => {
        await page.goto("/auth/login");

        // Clear email, fill password, try to submit
        const emailInput = page.getByLabel(/email/i);
        const passwordInput = page.getByLabel(/password/i);
        const submitButton = page.getByRole("button", { name: /sign in/i });

        await emailInput.fill("");
        await passwordInput.fill("somepassword");
        await submitButton.click();

        // The form should not navigate away (HTML5 required validation fires)
        await expect(page).toHaveURL(/\/auth\/login/);
    });

    test("form requires password field (HTML5 validation)", async ({
        page,
    }) => {
        await page.goto("/auth/login");

        const emailInput = page.getByLabel(/email/i);
        const submitButton = page.getByRole("button", { name: /sign in/i });

        await emailInput.fill("mst3k@virginia.edu");
        // Leave password empty
        await submitButton.click();

        // Should stay on login page
        await expect(page).toHaveURL(/\/auth\/login/);
    });

    test("has links to forgot password and sign up", async ({ page }) => {
        await page.goto("/auth/login");

        await expect(
            page.getByRole("link", { name: /forgot your password/i }),
        ).toBeVisible();
        await expect(
            page.getByRole("link", { name: /sign up/i }),
        ).toBeVisible();
    });

    /**
     * Live login round-trip with cognito-local.
     * Skipped: requires cognito-local service (docker compose target B).
     * When cognito-local is running + the COGNITO_ENDPOINT env is set on the app,
     * this test performs a real login with mst3k@virginia.edu / Test1234!
     */
    test.skip("live login with cognito-local (requires target B)", async ({
        page,
    }) => {
        await page.goto("/auth/login");

        await page.getByLabel(/email/i).fill("mst3k@virginia.edu");
        await page.getByLabel(/password/i).fill("Test1234!");
        await page.getByRole("button", { name: /sign in/i }).click();

        // After successful login, should redirect away from login page
        await page.waitForURL("**/", { timeout: 10_000 });

        // Header should show logged-in state (no "Sign in" link)
        const header = page.locator("header");
        await expect(
            header.getByRole("link", { name: /sign in/i }),
        ).not.toBeVisible();

        // /api/me should return authenticated state
        const meResponse = await page.request.get("/api/me");
        const meBody = await meResponse.json();
        expect(meBody.isAuthenticated).toBe(true);
        expect(meBody.user).not.toBeNull();
    });

    test("sends logged-out visitors to login with a way back to the review form", async ({
        page,
    }) => {
        await page.goto("/reviews/new?course=1");

        await expect(page).toHaveURL(
            `/auth/login?redirectTo=${encodeURIComponent("/reviews/new?course=1")}`,
        );
    });
});
