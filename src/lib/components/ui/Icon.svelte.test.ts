import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import Icon from "./Icon.svelte";

describe("Icon", () => {
    it("renders an SVG element for a valid icon name", async () => {
        const screen = await render(Icon, { name: "Search" });

        const svg = screen.container.querySelector("svg");
        expect(svg).not.toBeNull();
    });

    it("renders nothing for an invalid icon name", async () => {
        const screen = await render(Icon, {
            name: "NonExistentIconXYZ123",
        });

        const svg = screen.container.querySelector("svg");
        expect(svg).toBeNull();
    });

    it("applies default md size (20px)", async () => {
        const screen = await render(Icon, { name: "Search" });

        const svg = screen.container.querySelector("svg");
        expect(svg).not.toBeNull();
        expect(svg!.getAttribute("width")).toBe("20");
        expect(svg!.getAttribute("height")).toBe("20");
    });

    it("applies xs size (12px)", async () => {
        const screen = await render(Icon, { name: "Search", size: "xs" });

        const svg = screen.container.querySelector("svg");
        expect(svg).not.toBeNull();
        expect(svg!.getAttribute("width")).toBe("12");
        expect(svg!.getAttribute("height")).toBe("12");
    });

    it("applies lg size (24px)", async () => {
        const screen = await render(Icon, { name: "Search", size: "lg" });

        const svg = screen.container.querySelector("svg");
        expect(svg).not.toBeNull();
        expect(svg!.getAttribute("width")).toBe("24");
        expect(svg!.getAttribute("height")).toBe("24");
    });

    it("applies custom numeric size", async () => {
        const screen = await render(Icon, { name: "Search", size: 32 });

        const svg = screen.container.querySelector("svg");
        expect(svg).not.toBeNull();
        expect(svg!.getAttribute("width")).toBe("32");
        expect(svg!.getAttribute("height")).toBe("32");
    });

    it("is aria-hidden by default", async () => {
        const screen = await render(Icon, { name: "Search" });

        const svg = screen.container.querySelector("svg");
        expect(svg).not.toBeNull();
        expect(svg!.getAttribute("aria-hidden")).toBe("true");
    });

    it("sets aria-label when ariaHidden is false", async () => {
        const screen = await render(Icon, {
            name: "Search",
            ariaHidden: false,
        });

        const svg = screen.container.querySelector("svg");
        expect(svg).not.toBeNull();
        expect(svg!.getAttribute("aria-hidden")).toBe("false");
        expect(svg!.getAttribute("aria-label")).toBe("Search");
    });

    it("passes custom class to the SVG element", async () => {
        const screen = await render(Icon, {
            name: "Search",
            class: "text-red-500",
        });

        const svg = screen.container.querySelector("svg");
        expect(svg).not.toBeNull();
        expect(svg!.className.baseVal || svg!.getAttribute("class")).toContain(
            "text-red-500",
        );
    });
});
