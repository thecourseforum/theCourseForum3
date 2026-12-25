import { test, expect } from "@playwright/test";

test.describe("Landing page", () => {
    test("loads and has the hero heading and search", async ({ page }) => {
        await page.goto("/");

        // Hero heading should be visible
        await expect(
            page.getByRole("heading", { name: /find your next course/i }),
        ).toBeVisible();

        // Hero search input has a more specific label than the nav one
        const heroSearch = page.getByRole("combobox", {
            name: /search courses, instructors/i,
        });
        await expect(heroSearch).toBeVisible();
    });

    test("has navigation header with expected links", async ({ page }) => {
        await page.goto("/");

        // Nav should contain Browse link
        const nav = page.locator("header");
        await expect(nav).toBeVisible();
        await expect(nav.getByRole("link", { name: /browse/i })).toBeVisible();
    });

    test("has a footer", async ({ page }) => {
        await page.goto("/");

        const footer = page.locator("footer");
        await expect(footer).toBeVisible();
    });
});
