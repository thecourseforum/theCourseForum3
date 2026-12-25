import { test, expect } from "@playwright/test";

const VIEWPORT_WIDTHS = [320, 375];
const PATHS = ["/", "/?mode=clubs", "/CS/2100/1"];

for (const width of VIEWPORT_WIDTHS) {
    test.describe(`Phone layout at ${width}px`, () => {
        test.use({
            viewport: { width, height: 800 },
            isMobile: true,
            hasTouch: true,
        });

        for (const path of PATHS) {
            test(`${path} does not scroll sideways`, async ({ page }) => {
                const response = await page.goto(path);
                expect(response?.ok()).toBe(true);
                await expect(
                    page.getByRole("heading", { level: 1 }),
                ).toBeVisible();

                const scrollWidth = await page.evaluate(
                    () => document.documentElement.scrollWidth,
                );
                expect(scrollWidth).toBeLessThanOrEqual(width);
            });
        }
    });
}
