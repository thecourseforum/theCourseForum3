import { test, expect, type Page } from "@playwright/test";

const signIn = (page: Page) => page.locator('header a[href^="/auth/login"]');
const profileLink = (page: Page) =>
    page.locator("header").getByRole("link", { name: "My Profile" });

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
            "data-logged-in",
        );
    });

    test.describe("with the logged_in cookie", () => {
        test.beforeEach(async ({ context, baseURL }) => {
            await context.addCookies([
                { name: "logged_in", value: "1", url: baseURL! },
            ]);
        });

        test("links to the profile until the avatar appears", async ({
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

            await expect(profileLink(page)).toBeVisible();
            await expect(signIn(page)).toBeHidden();

            release();
            await expect(
                page.getByRole("button", { name: "User menu" }),
            ).toBeVisible();
            await expect(profileLink(page)).toHaveCount(0);
            await expect(signIn(page)).toHaveCount(0);
        });

        test("keeps the saved initials when the request fails", async ({
            page,
        }) => {
            await page.addInitScript(() =>
                localStorage.setItem("account-initials", "JD"),
            );
            const release = await holdMe(page, 500, {});
            const meResponse = page.waitForResponse("**/api/me");
            await page.goto("/");
            await expect(profileLink(page)).toBeVisible();

            release();
            await (await meResponse).finished();
            await expect(page.locator("html")).toHaveAttribute(
                "data-logged-in",
                "initials",
            );
            await expect(profileLink(page)).toBeVisible();
            await expect(signIn(page)).toBeHidden();
        });

        test("opens the profile if the app never loads", async ({ page }) => {
            await page.route("**/*", (route) =>
                route.request().resourceType() === "script"
                    ? route.abort()
                    : route.continue(),
            );
            await page.goto("/");

            await expect(signIn(page)).toBeHidden();
            await profileLink(page).click();
            await expect(page).toHaveURL(/\/auth\/login\?redirectTo=/);
        });

        test("shows Sign In if the cookie is gone before the app loads", async ({
            page,
            context,
        }) => {
            let release = () => {};
            const released = new Promise<void>(
                (resolve) => (release = resolve),
            );
            await page.route("**/*", async (route) => {
                if (route.request().resourceType() === "script") await released;
                await route.continue();
            });
            await page.goto("/", { waitUntil: "commit" });
            await expect(profileLink(page)).toBeVisible();

            await context.clearCookies({ name: "logged_in" });
            release();
            await expect(signIn(page)).toBeVisible();
            await expect(profileLink(page)).toBeHidden();
        });

        test("shows Sign In after navigating once the cookie is gone", async ({
            page,
            context,
        }) => {
            const release = await holdMe(page, 500, {});
            const meResponse = page.waitForResponse("**/api/me");
            await page.goto("/");
            release();
            await (await meResponse).finished();
            await expect(profileLink(page)).toBeVisible();

            await context.clearCookies({ name: "logged_in" });
            await profileLink(page).click();
            await expect(page).toHaveURL(/\/auth\/login/);
            await expect(signIn(page)).toBeVisible();
            await expect(profileLink(page)).toBeHidden();
        });

        test("shows Sign In once the session is invalid", async ({ page }) => {
            const release = await holdMe(page, 200, {
                isAuthenticated: false,
                user: null,
                votes: {},
                ownedReviewIds: [],
            });
            const meRequest = page.waitForRequest("**/api/me");
            await page.goto("/");
            await meRequest;
            await expect(signIn(page)).toBeHidden();

            release();
            await expect(signIn(page)).toBeVisible();
            await expect(profileLink(page)).toBeHidden();
        });
    });
});
