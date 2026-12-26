import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import ButtonTestWrapper from "./ButtonTestWrapper.svelte";

describe("Button", () => {
    it("renders children text with default primary variant", async () => {
        const screen = await render(ButtonTestWrapper, {
            text: "Click me",
            variant: "primary",
        });

        await expect.element(page.getByText("Click me")).toBeInTheDocument();
        const button = screen.container.querySelector("button");
        expect(button).not.toBeNull();
        expect(button!.classList).toContain("bg-primary");
        expect(button!.className).toContain("text-white");
    });

    it("renders as an anchor when href is provided", async () => {
        const screen = await render(ButtonTestWrapper, {
            text: "Learn more",
            variant: "link",
            href: "/example",
        });

        const anchor = screen.container.querySelector("a");
        expect(anchor).not.toBeNull();
        expect(anchor!.getAttribute("href")).toBe("/example");
        const button = screen.container.querySelector("button");
        expect(button).toBeNull();
    });

    it("applies disabled state with opacity and aria-disabled", async () => {
        const screen = await render(ButtonTestWrapper, {
            text: "Disabled",
            variant: "primary",
            disabled: true,
        });

        const button = screen.container.querySelector("button");
        expect(button).not.toBeNull();
        expect(button!.className).toContain("opacity-50");
        expect(button!.className).toContain("pointer-events-none");
        expect(button!.getAttribute("aria-disabled")).toBe("true");
        expect(button!.disabled).toBe(true);
    });

    it("shows loading spinner and applies disabled styling when loading", async () => {
        const screen = await render(ButtonTestWrapper, {
            text: "Saving...",
            variant: "primary",
            loading: true,
        });

        await expect.element(page.getByText("Saving...")).toBeInTheDocument();
        const button = screen.container.querySelector("button");
        expect(button).not.toBeNull();
        expect(button!.className).toContain("opacity-50");
        expect(button!.getAttribute("aria-disabled")).toBe("true");
        // Loading spinner icon should be present
        const spinner = screen.container.querySelector(".animate-spin");
        expect(spinner).not.toBeNull();
    });

    it("applies danger variant classes", async () => {
        const screen = await render(ButtonTestWrapper, {
            text: "Delete",
            variant: "danger",
        });

        const button = screen.container.querySelector("button");
        expect(button).not.toBeNull();
        expect(button!.className).toContain("bg-red-600");
        expect(button!.className).toContain("text-white");
    });

    it("applies fullWidth class when fullWidth is true", async () => {
        const screen = await render(ButtonTestWrapper, {
            text: "Full Width Button",
            variant: "primary",
            fullWidth: true,
        });

        const button = screen.container.querySelector("button");
        expect(button).not.toBeNull();
        expect(button!.className).toContain("w-full");
    });

    it("applies iconOnly size classes for icon-only buttons", async () => {
        const screen = await render(ButtonTestWrapper, {
            text: "",
            variant: "ghost",
            size: "sm",
            iconOnly: true,
            "aria-label": "Search",
        });

        const button = screen.container.querySelector("button");
        expect(button).not.toBeNull();
        // iconOnly sm uses h-8 w-8 (not px-3)
        expect(button!.className).toContain("w-8");
        expect(button!.className).toContain("h-8");
        expect(button!.getAttribute("aria-label")).toBe("Search");
    });

    it("renders as button (not anchor) when href provided but disabled", async () => {
        const screen = await render(ButtonTestWrapper, {
            text: "Disabled Link",
            variant: "primary",
            href: "/example",
            disabled: true,
        });

        // When disabled + href, should render as button, not anchor
        const button = screen.container.querySelector("button");
        expect(button).not.toBeNull();
        const anchor = screen.container.querySelector("a");
        expect(anchor).toBeNull();
    });
});
