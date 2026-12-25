import { test, expect } from "@playwright/test";

test.describe("Search", () => {
    test("the header search is on every page except home", async ({ page }) => {
        const headerSearch = page.getByRole("banner").getByRole("combobox");

        await page.goto("/");
        await expect(page.getByRole("combobox")).toHaveCount(1);
        await expect(headerSearch).toHaveCount(0);

        await page.goto("/about");
        await expect(headerSearch).toBeVisible();

        await page.goto("/search?q=CS");
        await expect(headerSearch).toHaveValue("CS");
    });

    test("search page renders with heading", async ({ page }) => {
        await page.goto("/search");

        // The search page should have a "Search" heading
        await expect(
            page.getByRole("heading", { name: /search/i }),
        ).toBeVisible();
    });

    test("searching for 'CS' returns course results", async ({ page }) => {
        await page.goto("/search?q=CS");

        // Should see CS courses in results — use .first() for multiple matches
        await expect(
            page
                .getByText(/Data Structures|Computer Organization|Algorithms/i)
                .first(),
        ).toBeVisible();
    });

    test("searching for an instructor surname returns results", async ({
        page,
    }) => {
        // Search for Wilson — should find the instructor in the Instructors tab
        await page.goto("/search?q=Wilson");

        // Click the Instructors tab to see instructor results
        await page.getByRole("tab", { name: /instructors/i }).click();

        // Should find Wilson in the instructor results
        await expect(page.getByText(/Wilson/).first()).toBeVisible();
    });

    test("search results link to correct course pages", async ({ page }) => {
        await page.goto("/search?q=Data+Structures");

        // Find a result link and verify it points to a course route
        // Use .first() because there are multiple "Data Structures" courses
        const resultLink = page
            .getByRole("link", {
                name: /Data Structures/i,
            })
            .first();
        await expect(resultLink).toBeVisible();

        // The href should be like /CS/2100 or /CS/2150
        const href = await resultLink.getAttribute("href");
        expect(href).toMatch(/\/CS\/\d+/);
    });
});
