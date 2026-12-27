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

    test("keeps the current page through sign in and sign up", async ({
        page,
    }) => {
        const returnTo = `redirectTo=${encodeURIComponent("/CS/2100?recency=all")}`;
        await page.goto("/CS/2100?recency=all");
        await page.getByRole("link", { name: "Sign In" }).click();
        await expect(page).toHaveURL(`/auth/login?${returnTo}`);

        await page.getByRole("link", { name: "Sign up" }).click();
        await expect(page).toHaveURL(`/auth/signup?${returnTo}`);
        await expect(
            page.getByRole("banner").getByRole("link", { name: "Sign In" }),
        ).toHaveAttribute("href", `/auth/login?${returnTo}`);

        await page
            .getByRole("main")
            .getByRole("link", { name: "Sign in" })
            .click();
        await expect(page).toHaveURL(`/auth/login?${returnTo}`);

        await page.getByRole("link", { name: /forgot your password/i }).click();
        await expect(page).toHaveURL(`/auth/forgot?${returnTo}`);
    });

    test("updates the Sign In link without a full page load", async ({
        page,
    }) => {
        await page.goto("/");
        const signIn = page.getByRole("link", { name: "Sign In" });
        await expect(signIn).toHaveAttribute("href", "/auth/login");

        await page
            .getByRole("banner")
            .getByRole("link", { name: "About" })
            .click();
        await expect(signIn).toHaveAttribute(
            "href",
            "/auth/login?redirectTo=%2Fabout",
        );
    });

    test("sends logged-out visitors back to the same page of My Reviews", async ({
        page,
    }) => {
        await page.goto("/profile/reviews?page=2");
        await expect(page).toHaveURL(
            `/auth/login?redirectTo=${encodeURIComponent("/profile/reviews?page=2")}`,
        );
    });
});
