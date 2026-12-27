import { describe, it, expect, afterEach } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import {
    getRecentCourses,
    rememberRecentCourse,
} from "$lib/utils/recent-courses";
import AppHeader from "./AppHeader.svelte";
import type { MePersonalization } from "$lib/types/me";

describe("AppHeader", () => {
    afterEach(async () => {
        await page.viewport(414, 896);
        localStorage.removeItem("theme");
        document.documentElement.removeAttribute("data-theme");
        document.documentElement.removeAttribute("data-logged-in");
        document.documentElement.style.removeProperty("--account-initials");
    });

    it("persists both dark and light theme selections", async () => {
        document.documentElement.setAttribute("data-theme", "light");
        await render(AppHeader);

        await page
            .getByRole("button", { name: "Switch to dark theme" })
            .click();
        expect(document.documentElement.getAttribute("data-theme")).toBe(
            "dark",
        );
        expect(localStorage.getItem("theme")).toBe("dark");

        await page
            .getByRole("button", { name: "Switch to light theme" })
            .click();
        expect(document.documentElement.getAttribute("data-theme")).toBe(
            "light",
        );
        expect(localStorage.getItem("theme")).toBe("light");
    });

    it("initializes the toggle from the theme restored at startup", async () => {
        localStorage.setItem("theme", "dark");
        document.documentElement.setAttribute("data-theme", "dark");
        await render(AppHeader);

        await page
            .getByRole("button", { name: "Switch to light theme" })
            .click();
        expect(document.documentElement.getAttribute("data-theme")).toBe(
            "light",
        );
        expect(localStorage.getItem("theme")).toBe("light");
    });

    it("renders logo link with home href and aria-label", async () => {
        await render(AppHeader);

        const logoLink = page.getByRole("link", {
            name: "theCourseForum home",
        });
        await expect.element(logoLink).toBeInTheDocument();
        await expect.element(logoLink).toHaveAttribute("href", "/");
    });

    it("renders nav links (Browse, About)", async () => {
        await render(AppHeader, { currentRoute: "/" });

        await expect.element(page.getByText("Browse")).toBeInTheDocument();
        await expect.element(page.getByText("About")).toBeInTheDocument();
    });

    it("marks active nav link with aria-current='page'", async () => {
        const screen = await render(AppHeader, { currentRoute: "/browse" });

        // The Browse link in the desktop nav should have aria-current="page"
        const browseLinks =
            screen.container.querySelectorAll('a[href="/browse"]');
        const desktopBrowseLink = browseLinks[0];
        expect(desktopBrowseLink).not.toBeNull();
        expect(desktopBrowseLink!.getAttribute("aria-current")).toBe("page");

        // About link should NOT have aria-current
        const aboutLinks =
            screen.container.querySelectorAll('a[href="/about"]');
        const desktopAboutLink = aboutLinks[0];
        expect(desktopAboutLink!.getAttribute("aria-current")).toBeNull();
    });

    it("shows Sign In button linking to /auth/login when anonymous", async () => {
        const screen = await render(AppHeader);

        await expect.element(page.getByText("Sign In")).toBeInTheDocument();

        const signInLink = screen.container.querySelector(
            'a[href="/auth/login"]',
        );
        expect(signInLink).not.toBeNull();
    });

    it("updates the Sign In link when the page changes", async () => {
        const screen = await render(AppHeader, {
            signInHref: "/auth/login?redirectTo=%2FCS%2F2100",
        });
        const signIn = page.getByRole("link", { name: "Sign In" });
        await expect
            .element(signIn)
            .toHaveAttribute("href", "/auth/login?redirectTo=%2FCS%2F2100");

        await screen.rerender({
            signInHref: "/auth/login?redirectTo=%2Fabout",
        });
        await expect
            .element(signIn)
            .toHaveAttribute("href", "/auth/login?redirectTo=%2Fabout");
    });

    it.each([
        { case: "a user icon", state: "", initials: "", icon: true },
        {
            case: "the saved initials",
            state: "initials",
            initials: "JD",
            icon: false,
        },
    ])(
        "links to the profile with $case while the account loads",
        async ({ state, initials, icon }) => {
            const root = document.documentElement;
            root.setAttribute("data-logged-in", state);
            root.style.setProperty(
                "--account-initials",
                JSON.stringify(initials),
            );
            const screen = await render(AppHeader);

            const profile = page.getByRole("link", { name: "My Profile" });
            const signIn = screen.container.querySelector<HTMLElement>(
                'a[href="/auth/login"]',
            )!;
            await expect.element(profile).toBeVisible();
            await expect.element(profile).toHaveAttribute("href", "/profile");
            await expect.element(signIn).not.toBeVisible();

            const circle = profile.element().querySelector("span")!;
            expect(getComputedStyle(circle, "::before").content).toBe(
                JSON.stringify(initials),
            );
            expect(
                getComputedStyle(circle.querySelector("svg")!).display !==
                    "none",
            ).toBe(icon);

            root.removeAttribute("data-logged-in");
            await expect.element(profile).not.toBeInTheDocument();
            await expect.element(signIn).toBeVisible();
        },
    );

    it("keeps the account circle in the same place once the account loads", async () => {
        document.documentElement.setAttribute("data-logged-in", "");
        const screen = await render(AppHeader);
        const place = () => {
            const { x, y, width, height } = screen.container
                .querySelector("header span.rounded-full")!
                .getBoundingClientRect();
            return { x, y, width, height };
        };
        const before = place();

        await screen.rerender({
            me: {
                isAuthenticated: true,
                user: {
                    id: 1,
                    firstName: "Jane",
                    lastName: "Doe",
                    email: "jd4ab@virginia.edu",
                },
                votes: {},
                ownedReviewIds: new Set<string>(),
            },
        });

        await expect
            .element(page.getByRole("button", { name: "User menu" }))
            .toBeVisible();
        expect(place()).toEqual(before);
    });

    it("shows user initials avatar when authenticated", async () => {
        const me: MePersonalization = {
            isAuthenticated: true,
            user: {
                id: 1,
                firstName: "Jane",
                lastName: "Doe",
                email: "jd4ab@virginia.edu",
                graduationYear: "2025",
            },
            votes: {},
            ownedReviewIds: new Set(),
        };

        await render(AppHeader, { me });

        // Should show user initials (JD) and NOT show Sign In
        await expect.element(page.getByText("JD")).toBeInTheDocument();

        // Sign In should not be present
        const signInLocator = page.getByText("Sign In");
        await expect.element(signInLocator).not.toBeInTheDocument();
    });

    it.each([
        {
            case: "no names",
            firstName: "",
            lastName: "",
            initials: "M",
            lines: ["mst3k@virginia.edu"],
        },
        {
            case: "only a first name",
            firstName: "Jane",
            lastName: "",
            initials: "J",
            lines: ["Jane", "mst3k@virginia.edu"],
        },
        {
            case: "only a last name",
            firstName: "",
            lastName: "Doe",
            initials: "D",
            lines: ["Doe", "mst3k@virginia.edu"],
        },
        {
            case: "both names",
            firstName: "Jane",
            lastName: "Doe",
            initials: "JD",
            lines: ["Jane Doe", "mst3k@virginia.edu"],
        },
    ])(
        "shows the avatar and dropdown identity with $case",
        async ({ firstName, lastName, initials, lines }) => {
            const screen = await render(AppHeader, {
                me: {
                    isAuthenticated: true,
                    user: {
                        id: 1,
                        firstName,
                        lastName,
                        email: "mst3k@virginia.edu",
                    },
                    votes: {},
                    ownedReviewIds: new Set<string>(),
                },
            });

            const userMenu = page.getByRole("button", { name: "User menu" });
            await expect.element(userMenu).toHaveTextContent(initials);
            expect(userMenu.element().textContent?.trim()).toBe(initials);

            await userMenu.click();
            await expect
                .element(page.getByText("mst3k@virginia.edu"))
                .toBeInTheDocument();
            const identity = [...screen.container.querySelectorAll("p")].map(
                (line) => line.textContent?.trim(),
            );
            expect(identity).toEqual(lines);
        },
    );

    it("shows My Profile and My Reviews in user dropdown", async () => {
        const me: MePersonalization = {
            isAuthenticated: true,
            user: {
                id: 1,
                firstName: "Jane",
                lastName: "Doe",
                email: "jd4ab@virginia.edu",
                graduationYear: "2025",
            },
            votes: {},
            ownedReviewIds: new Set(),
        };

        const screen = await render(AppHeader, { me });

        // Open the user dropdown
        const userMenuBtn = screen.container.querySelector(
            'button[aria-label="User menu"]',
        ) as HTMLElement;
        expect(userMenuBtn).not.toBeNull();
        userMenuBtn.click();
        await new Promise((r) => requestAnimationFrame(r));

        const profileLink =
            screen.container.querySelector('a[href="/profile"]');
        expect(profileLink).not.toBeNull();
        expect(profileLink!.textContent?.trim()).toBe("My Profile");

        const reviewsLink = screen.container.querySelector(
            'a[href="/profile/reviews"]',
        );
        expect(reviewsLink).not.toBeNull();
        expect(reviewsLink!.textContent?.trim()).toBe("My Reviews");
    });

    it("renders logout as a POST form", async () => {
        const me: MePersonalization = {
            isAuthenticated: true,
            user: {
                id: 1,
                firstName: "Jane",
                lastName: "Doe",
                email: "jd4ab@virginia.edu",
                graduationYear: "2025",
            },
            votes: {},
            ownedReviewIds: new Set(),
        };

        const screen = await render(AppHeader, { me });

        // Open the user dropdown
        const userMenuBtn = screen.container.querySelector(
            'button[aria-label="User menu"]',
        ) as HTMLElement;
        expect(userMenuBtn).not.toBeNull();
        userMenuBtn.click();
        await new Promise((r) => requestAnimationFrame(r));

        const logoutForm = screen.container.querySelector(
            'form[action="/auth/logout"][method="post"]',
        );
        expect(logoutForm).not.toBeNull();

        const logoutButton = logoutForm!.querySelector('button[type="submit"]');
        expect(logoutButton).not.toBeNull();
        expect(logoutButton!.textContent?.trim()).toBe("Sign Out");

        rememberRecentCourse({ mnemonic: "CS", number: 2100, title: "DSA" });
        logoutForm!.addEventListener("submit", (event) =>
            event.preventDefault(),
        );
        (logoutButton as HTMLElement).click();
        expect(getRecentCourses()).toEqual([]);
    });

    it("shows search bar when showSearch is true", async () => {
        const screen = await render(AppHeader, {
            showSearch: true,
            mode: "courses",
        });

        const searchInput = screen.container.querySelector(
            'input[type="search"]',
        );
        expect(searchInput).not.toBeNull();
    });

    it("hides search bar when showSearch is false", async () => {
        const screen = await render(AppHeader, { showSearch: false });

        const searchInput = screen.container.querySelector(
            'input[type="search"], input[placeholder*="Search"]',
        );
        expect(searchInput).toBeNull();
    });

    it.each([390, 800, 1280])(
        "keeps the search bar inside the header at %ipx",
        async (width) => {
            await page.viewport(width, 800);
            const screen = await render(AppHeader, { searchQuery: "CS 2100" });

            const input = page.getByRole("combobox");
            await expect.element(input).toBeVisible();
            await expect.element(input).toHaveValue("CS 2100");

            const header = screen.container.querySelector("header")!;
            const box = input.element().getBoundingClientRect();
            expect(box.width).toBeGreaterThan(200);
            expect(box.bottom).toBeLessThan(
                header.getBoundingClientRect().bottom,
            );
            expect(header.scrollWidth).toBeLessThanOrEqual(width);
        },
    );

    it("searches clubs in clubs mode", async () => {
        const screen = await render(AppHeader, {
            showSearch: true,
            mode: "clubs",
        });

        const searchInput =
            screen.container.querySelector('input[name="mode"]');
        expect(searchInput).toHaveProperty("value", "clubs");
    });

    it("has a theme toggle button", async () => {
        const themeButton = page.getByRole("button", {
            name: /switch to (light|dark) theme/i,
        });
        await render(AppHeader);

        await expect.element(themeButton).toBeInTheDocument();
    });

    it("shows mobile menu button", async () => {
        await render(AppHeader);

        const mobileMenuBtn = page.getByRole("button", { name: "Open menu" });
        await expect.element(mobileMenuBtn).toBeInTheDocument();
        await expect
            .element(mobileMenuBtn)
            .toHaveAttribute("aria-expanded", "false");
    });
});
