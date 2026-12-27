import { test, expect } from "@playwright/test";

test.describe("Browse and course navigation", () => {
    test("browse page renders schools", async ({ page }) => {
        await page.goto("/browse");

        // Should see at least one school from seed data
        await expect(
            page.getByText("School of Engineering and Applied Science"),
        ).toBeVisible();
        await expect(
            page.getByText("College of Arts and Sciences"),
        ).toBeVisible();
    });

    test("open Browse from home and submit the course search form", async ({
        page,
    }) => {
        await page.goto("/");
        await page
            .getByRole("main")
            .getByRole("link", { name: /browse/i })
            .click();
        await expect(
            page.getByRole("heading", { name: "Browse", exact: true }),
        ).toBeVisible();

        const search = page.getByRole("form", {
            name: "Advanced course search",
        });
        await expect(search.getByLabel("Min GPA")).toBeVisible();
        await search
            .getByLabel("Title", { exact: true })
            .fill("Data Structures");
        await search.getByRole("button", { name: "Search Classes" }).click();
        await expect(
            page.getByRole("heading", { name: "Search Results" }),
        ).toBeVisible();
        await expect(
            page.getByText(/Data Structures and Algorithms/i).first(),
        ).toBeVisible();
    });

    test("navigate into a subject (CS) and see courses", async ({ page }) => {
        await page.goto("/CS");

        // The page heading or title area should contain the course
        // Use getByRole heading to be specific and avoid strict mode violation
        // (course title appears in both h3 and description)
        const courseCard = page.getByRole("link", {
            name: /CS 2100.*Data Structures/i,
        });
        await expect(courseCard.first()).toBeVisible();

        // Another CS course should be present
        await expect(
            page.getByRole("link", { name: /CS 2130.*Computer Organization/i }),
        ).toBeVisible();
    });

    test("course page renders details and instructors", async ({ page }) => {
        await page.goto("/CS/2100");

        // Course title in the main heading
        await expect(
            page.getByRole("heading", {
                name: /CS.*2100.*Data Structures/i,
            }),
        ).toBeVisible();

        // Should show instructor(s) — Wilson teaches CS 2100
        await expect(page.getByText(/Wilson/).first()).toBeVisible();
    });

    test("course-instructor page has reviews and ratings", async ({ page }) => {
        // CS 2100 is taught by instructor ID 1 (Wilson) in seed.
        // Wilson is the first instructor inserted, so ID 1.
        await page.goto("/CS/2100/1");

        // The heading is the instructor name on course-instructor pages
        await expect(
            page.getByRole("heading", { name: /James Wilson/i }),
        ).toBeVisible();

        // Course link should be present (in breadcrumb and subtitle)
        await expect(
            page.getByRole("link", { name: "CS 2100" }).first(),
        ).toBeVisible();

        // Course title in the subtitle area
        await expect(
            page.getByText(/Data Structures and Algorithms 1/i).first(),
        ).toBeVisible();

        // Rating statistics panel should be present
        await expect(
            page.getByRole("region", { name: /rating statistics/i }),
        ).toBeVisible();

        // At least one review card should be present (seed has 7 reviews for CS 2100)
        await expect(
            page
                .getByText(
                    /Great course|Challenging but rewarding|Heavy workload/,
                )
                .first(),
        ).toBeVisible();

        // Grade/GPA indicator in the stats region
        await expect(page.getByText(/GPA/i).first()).toBeVisible();
    });

    test("sorting reviews updates the page without a full reload", async ({
        page,
    }) => {
        await page.goto("/CS/2100/1?page=1&ref=share");
        const sort = page.getByLabel("Sort reviews");
        await page.waitForLoadState("networkidle");
        await page.evaluate(() => {
            document.documentElement.dataset.sameDocument = "true";
        });

        await sort.focus();
        await sort.selectOption("highest");
        await expect(page).toHaveURL(
            "/CS/2100/1?ref=share&sort=highest#reviews",
        );
        await expect(sort).toBeFocused();

        await page.goBack();
        await expect(page).toHaveURL("/CS/2100/1?page=1&ref=share");
        await expect(sort).toHaveValue("recent");

        await page.goForward();
        await expect(sort).toHaveValue("highest");
        await expect(page.locator("html")).toHaveAttribute(
            "data-same-document",
            "true",
        );
    });
});
