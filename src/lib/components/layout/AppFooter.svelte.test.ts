import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import AppFooter from "./AppFooter.svelte";

describe("AppFooter", () => {
    it("renders theCourseForum brand with tagline", async () => {
        const screen = await render(AppFooter);

        const brandEl = screen.container.querySelector(
            ".text-lg.font-semibold",
        );
        expect(brandEl).not.toBeNull();
        expect(brandEl!.textContent?.trim()).toBe("theCourseForum");

        await expect
            .element(
                page.getByText(
                    /Connecting you to the courses you love since 2005/,
                ),
            )
            .toBeInTheDocument();
    });

    it("always renders theCourseForum brand regardless of mode", async () => {
        const screen = await render(AppFooter, { mode: "clubs" });

        const brandEl = screen.container.querySelector(
            ".text-lg.font-semibold",
        );
        expect(brandEl).not.toBeNull();
        expect(brandEl!.textContent?.trim()).toBe("theCourseForum");
    });

    it("renders all three nav columns with headings", async () => {
        await render(AppFooter);

        await expect.element(page.getByText("Product")).toBeInTheDocument();
        await expect.element(page.getByText("Company")).toBeInTheDocument();
        await expect.element(page.getByText("Legal")).toBeInTheDocument();
    });

    it("renders nav links with correct hrefs", async () => {
        const screen = await render(AppFooter);

        const browseLink = screen.container.querySelector('a[href="/browse"]');
        expect(browseLink).not.toBeNull();
        expect(browseLink!.textContent?.trim()).toBe("Browse Courses");

        const reviewLink = screen.container.querySelector(
            'a[href="/reviews/new"]',
        );
        expect(reviewLink).not.toBeNull();
        expect(reviewLink!.textContent?.trim()).toBe("Write a Review");

        const aboutLink = screen.container.querySelector('a[href="/about"]');
        expect(aboutLink).not.toBeNull();
        expect(aboutLink!.textContent?.trim()).toBe("About Us");

        const contactLink = screen.container.querySelector(
            'a[href="mailto:support@thecourseforum.com"]',
        );
        expect(contactLink).not.toBeNull();
        expect(contactLink!.textContent?.trim()).toBe("Contact");

        const termsLink = screen.container.querySelector('a[href="/terms"]');
        expect(termsLink).not.toBeNull();
        expect(termsLink!.textContent?.trim()).toBe("Terms of Service");

        const privacyLink =
            screen.container.querySelector('a[href="/privacy"]');
        expect(privacyLink).not.toBeNull();
        expect(privacyLink!.textContent?.trim()).toBe("Privacy Policy");
    });

    it("renders social links with aria-labels and external target", async () => {
        const screen = await render(AppFooter);

        const discordLink = screen.container.querySelector(
            'a[aria-label="Discord"]',
        );
        expect(discordLink).not.toBeNull();
        expect(discordLink!.getAttribute("href")).toBe(
            "https://discord.gg/tAjzH7eyvW",
        );
        expect(discordLink!.getAttribute("target")).toBe("_blank");
        expect(discordLink!.getAttribute("rel")).toBe("noopener noreferrer");

        const instagramLink = screen.container.querySelector(
            'a[aria-label="Instagram"]',
        );
        expect(instagramLink).not.toBeNull();
        expect(instagramLink!.getAttribute("href")).toBe(
            "https://www.instagram.com/thecourseforum_uva/",
        );

        const twitterLink = screen.container.querySelector(
            'a[aria-label="Twitter"]',
        );
        expect(twitterLink).not.toBeNull();
        expect(twitterLink!.getAttribute("href")).toBe(
            "https://twitter.com/thecourseforum",
        );

        const facebookLink = screen.container.querySelector(
            'a[aria-label="Facebook"]',
        );
        expect(facebookLink).not.toBeNull();
        expect(facebookLink!.getAttribute("href")).toBe(
            "https://www.facebook.com/thecourseforum",
        );
    });

    it("displays copyright with current year", async () => {
        const currentYear = new Date().getFullYear();
        await render(AppFooter);

        await expect
            .element(
                page.getByText(
                    new RegExp(
                        `${currentYear} theCourseForum\\. All rights reserved\\.`,
                    ),
                ),
            )
            .toBeInTheDocument();
    });
});
