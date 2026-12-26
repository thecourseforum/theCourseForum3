import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import LegalPageTestWrapper from "./LegalPageTestWrapper.svelte";

describe("LegalPage", () => {
    it("renders the title and subtitle", async () => {
        await render(LegalPageTestWrapper, {
            title: "Privacy Policy",
            subtitle: "Last updated: January 15, 2025",
        });

        await expect
            .element(
                page.getByRole("heading", { name: "Privacy Policy", level: 1 }),
            )
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Last updated: January 15, 2025"))
            .toBeInTheDocument();
    });

    it("renders different title and subtitle for Terms page", async () => {
        await render(LegalPageTestWrapper, {
            title: "Terms of Use",
            subtitle: "Effective: March 1, 2025",
        });

        await expect
            .element(
                page.getByRole("heading", { name: "Terms of Use", level: 1 }),
            )
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Effective: March 1, 2025"))
            .toBeInTheDocument();
    });

    it("renders the contentSlot prose content", async () => {
        await render(LegalPageTestWrapper, {
            title: "Privacy Policy",
            subtitle: "Last updated: January 15, 2025",
        });

        await expect
            .element(page.getByText("Information We Collect"))
            .toBeInTheDocument();
        await expect
            .element(page.getByText(/We collect information you provide/))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Provide and improve our services"))
            .toBeInTheDocument();
    });

    it("renders links within prose content", async () => {
        await render(LegalPageTestWrapper, {
            title: "Privacy Policy",
            subtitle: "Last updated: January 15, 2025",
        });

        const link = page.getByRole("link", { name: "contact us" });
        await expect.element(link).toBeInTheDocument();
        await expect.element(link).toHaveAttribute("href", "/contact");
    });

    it("wraps content in an article element with correct structure", async () => {
        const screen = await render(LegalPageTestWrapper, {
            title: "Privacy Policy",
            subtitle: "Last updated: January 15, 2025",
        });

        const article = screen.container.querySelector("article");
        expect(article).not.toBeNull();

        const section = article!.querySelector("section");
        expect(section).not.toBeNull();
        expect(section!.className).toContain("rounded-2xl");
        expect(section!.className).toContain("border");
        expect(section!.className).toContain("bg-bg-elevated");
    });

    it("renders h3 subheadings within content slot", async () => {
        await render(LegalPageTestWrapper, {
            title: "Privacy Policy",
            subtitle: "Last updated: January 15, 2025",
        });

        await expect
            .element(page.getByText("Third-Party Services"))
            .toBeInTheDocument();
    });
});
