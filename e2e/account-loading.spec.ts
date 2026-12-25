import { test, expect, type Page } from "@playwright/test";

const signIn = (page: Page) => page.locator('header a[href="/auth/login"]');

async function holdMe(page: Page, status: number, body: object) {
    let release = () => {};
    const released = new Promise<void>((resolve) => (release = resolve));
    await page.route("**/api/me", async (route) => {
        await released;
        await route.fulfill({ status, json: body });
    });
    return release;
}

test.describe("Header while the account loads", () => {
    test("shows Sign In immediately without the logged_in cookie", async ({
        page,
    }) => {
        await page.goto("/", { waitUntil: "commit" });

        await expect(signIn(page)).toBeVisible();
        await expect(page.locator("html")).not.toHaveAttribute(
            "data-account-loading",
        );
    });

    test.describe("with the logged_in cookie", () => {
        test.beforeEach(async ({ context, baseURL }) => {
            await context.addCookies([
                { name: "logged_in", value: "1", url: baseURL! },
            ]);
        });

        test("keeps Sign In hidden until the avatar appears", async ({
            page,
        }) => {
            const release = await holdMe(page, 200, {
                isAuthenticated: true,
                user: {
                    id: 1,
                    firstName: "Jane",
                    lastName: "Doe",
                    email: "jd4ab@virginia.edu",
                },
                votes: {},
                ownedReviewIds: [],
            });
            const meRequest = page.waitForRequest("**/api/me");
            await page.goto("/");
            await meRequest;

            await expect(signIn(page)).toBeAttached();
            await expect(signIn(page)).toBeHidden();

            release();
            await expect(
                page.getByRole("button", { name: "User menu" }),
            ).toBeVisible();
            await expect(signIn(page)).toHaveCount(0);
        });

        test("shows the saved initials until the account loads", async ({
            page,
        }) => {
            await page.addInitScript(() =>
                localStorage.setItem("account-initials", "JD"),
            );
            const release = await holdMe(page, 500, {});
            await page.goto("/");

            await expect(page.getByTestId("saved-avatar")).toBeVisible();
            await expect(signIn(page)).toBeHidden();

            release();
            await expect(page.getByTestId("saved-avatar")).toBeHidden();
            await expect(signIn(page)).toBeVisible();
        });

        test("shows Sign In after 15 seconds if the app never loads", async ({
            page,
        }) => {
            await page.clock.install();
            await page.route("**/*", (route) =>
                route.request().resourceType() === "script"
                    ? route.abort()
                    : route.continue(),
            );
            await page.goto("/");

            await expect(signIn(page)).toBeHidden();

            await page.clock.fastForward(15_000);
            await expect(signIn(page)).toBeVisible();
        });

        for (const [name, status, body] of [
            [
                "the session is invalid",
                200,
                {
                    isAuthenticated: false,
                    user: null,
                    votes: {},
                    ownedReviewIds: [],
                },
            ],
            ["the request fails", 500, {}],
        ] as const) {
            test(`shows Sign In once ${name}`, async ({ page }) => {
                const release = await holdMe(page, status, body);
                const meRequest = page.waitForRequest("**/api/me");
                await page.goto("/");
                await meRequest;

                await expect(signIn(page)).toBeHidden();

                release();
                await expect(signIn(page)).toBeVisible();
            });
        }
    });
});
