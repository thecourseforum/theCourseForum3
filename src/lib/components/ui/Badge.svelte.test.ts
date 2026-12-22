import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import BadgeTestWrapper from "./BadgeTestWrapper.svelte";

describe("Badge", () => {
    it("renders children text", async () => {
        await render(BadgeTestWrapper, {
            text: "New",
            variant: "default",
        });

        await expect.element(page.getByText("New")).toBeInTheDocument();
    });

    it("applies default variant classes", async () => {
        const screen = await render(BadgeTestWrapper, {
            text: "Default",
            variant: "default",
        });

        const badge = screen.container.querySelector("span");
        expect(badge).not.toBeNull();
        expect(badge!.className).toContain("bg-stone-100");
        expect(badge!.className).toContain("text-stone-600");
    });

    it("applies success variant classes", async () => {
        const screen = await render(BadgeTestWrapper, {
            text: "Passing",
            variant: "success",
        });

        const badge = screen.container.querySelector("span");
        expect(badge).not.toBeNull();
        expect(badge!.className).toContain("bg-green-500/15");
        expect(badge!.className).toContain("text-green-600");
    });

    it("applies danger variant classes", async () => {
        const screen = await render(BadgeTestWrapper, {
            text: "Failed",
            variant: "danger",
        });

        const badge = screen.container.querySelector("span");
        expect(badge).not.toBeNull();
        expect(badge!.className).toContain("bg-red-500/15");
        expect(badge!.className).toContain("text-red-600");
    });

    it("has correct base styling classes", async () => {
        const screen = await render(BadgeTestWrapper, {
            text: "Base",
            variant: "default",
        });

        const badge = screen.container.querySelector("span");
        expect(badge).not.toBeNull();
        expect(badge!.className).toContain("inline-flex");
        expect(badge!.className).toContain("rounded-full");
        expect(badge!.className).toContain("text-xs");
        expect(badge!.className).toContain("font-medium");
    });
});
