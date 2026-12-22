import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import Breadcrumb from "./Breadcrumb.svelte";

describe("Breadcrumb", () => {
    it("renders a single item as current page (no links)", async () => {
        const screen = await render(Breadcrumb, {
            items: [{ label: "Home" }],
        });

        await expect.element(page.getByText("Home")).toBeInTheDocument();
        // Single item should be rendered as a span with aria-current="page"
        const currentSpan = screen.container.querySelector(
            '[aria-current="page"]',
        );
        expect(currentSpan).not.toBeNull();
        expect(currentSpan!.textContent?.trim()).toBe("Home");
        // No links should exist
        const links = screen.container.querySelectorAll("a");
        expect(links.length).toBe(0);
    });

    it("renders two levels with a link and current page", async () => {
        const screen = await render(Breadcrumb, {
            items: [{ label: "Home", href: "/" }, { label: "Courses" }],
        });

        // First item should be a link
        const link = screen.container.querySelector('a[href="/"]');
        expect(link).not.toBeNull();
        expect(link!.textContent?.trim()).toBe("Home");

        // Last item should be current page span
        const currentSpan = screen.container.querySelector(
            '[aria-current="page"]',
        );
        expect(currentSpan).not.toBeNull();
        expect(currentSpan!.textContent?.trim()).toBe("Courses");
    });

    it("renders three levels with correct links and separators", async () => {
        const screen = await render(Breadcrumb, {
            items: [
                { label: "Home", href: "/" },
                { label: "Courses", href: "/courses" },
                { label: "CS 1110" },
            ],
        });

        // Two links for non-last items
        const links = screen.container.querySelectorAll("a");
        expect(links.length).toBe(2);
        expect(links[0].getAttribute("href")).toBe("/");
        expect(links[1].getAttribute("href")).toBe("/courses");

        // Last item is current page
        const currentSpan = screen.container.querySelector(
            '[aria-current="page"]',
        );
        expect(currentSpan).not.toBeNull();
        expect(currentSpan!.textContent?.trim()).toBe("CS 1110");

        // Chevron separators exist (SVG elements for non-last items)
        const svgs = screen.container.querySelectorAll("svg");
        expect(svgs.length).toBe(2);
    });

    it("uses a nav element with aria-label Breadcrumb", async () => {
        await render(Breadcrumb, {
            items: [{ label: "Home", href: "/" }, { label: "Page" }],
        });

        await expect
            .element(page.getByRole("navigation", { name: "Breadcrumb" }))
            .toBeInTheDocument();
    });

    it("renders current page with font-medium styling", async () => {
        const screen = await render(Breadcrumb, {
            items: [{ label: "Home", href: "/" }, { label: "Current" }],
        });

        const currentSpan = screen.container.querySelector(
            '[aria-current="page"]',
        );
        expect(currentSpan).not.toBeNull();
        expect(currentSpan!.className).toContain("font-medium");
    });

    it("renders links with muted text color class", async () => {
        const screen = await render(Breadcrumb, {
            items: [
                { label: "Home", href: "/" },
                { label: "Courses", href: "/courses" },
                { label: "Detail" },
            ],
        });

        const links = screen.container.querySelectorAll("a");
        expect(links.length).toBe(2);
        expect(links[0].className).toContain("text-[var(--fg-muted)]");
    });
});
