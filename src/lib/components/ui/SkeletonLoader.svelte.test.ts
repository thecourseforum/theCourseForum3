import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import SkeletonLoader from "./SkeletonLoader.svelte";

describe("SkeletonLoader", () => {
    it("renders a single skeleton element by default with role=status", async () => {
        const screen = await render(SkeletonLoader);

        const skeletons = screen.container.querySelectorAll('[role="status"]');
        expect(skeletons.length).toBe(1);
        expect(skeletons[0]!.getAttribute("aria-label")).toBe("Loading");
    });

    it("renders multiple skeletons when count > 1", async () => {
        const screen = await render(SkeletonLoader, { count: 3 });

        const skeletons = screen.container.querySelectorAll('[role="status"]');
        expect(skeletons.length).toBe(3);
    });

    it("marks subsequent skeletons as aria-hidden", async () => {
        const screen = await render(SkeletonLoader, { count: 3 });

        const skeletons = screen.container.querySelectorAll('[role="status"]');
        expect(skeletons[0]!.getAttribute("aria-hidden")).toBeNull();
        expect(skeletons[1]!.getAttribute("aria-hidden")).toBe("true");
        expect(skeletons[2]!.getAttribute("aria-hidden")).toBe("true");
    });

    it("applies text variant classes by default", async () => {
        const screen = await render(SkeletonLoader);

        const el = screen.container.querySelector('[role="status"]');
        expect(el).not.toBeNull();
        expect(el!.className).toContain("h-4");
        expect(el!.className).toContain("rounded-md");
    });

    it("applies title variant classes", async () => {
        const screen = await render(SkeletonLoader, { variant: "title" });

        const el = screen.container.querySelector('[role="status"]');
        expect(el).not.toBeNull();
        expect(el!.className).toContain("h-7");
        expect(el!.className).toContain("rounded-md");
    });

    it("applies avatar variant classes with no default width", async () => {
        const screen = await render(SkeletonLoader, { variant: "avatar" });

        const el = screen.container.querySelector(
            '[role="status"]',
        ) as HTMLElement;
        expect(el).not.toBeNull();
        expect(el.className).toContain("h-10");
        expect(el.className).toContain("w-10");
        expect(el.className).toContain("rounded-full");
        // avatar should not have width:100%
        expect(el.style.width).toBe("");
    });

    it("applies card variant classes", async () => {
        const screen = await render(SkeletonLoader, { variant: "card" });

        const el = screen.container.querySelector('[role="status"]');
        expect(el).not.toBeNull();
        expect(el!.className).toContain("h-32");
        expect(el!.className).toContain("rounded-xl");
    });

    it("applies custom width and height via inline styles", async () => {
        const screen = await render(SkeletonLoader, {
            width: "200px",
            height: "50px",
        });

        const el = screen.container.querySelector(
            '[role="status"]',
        ) as HTMLElement;
        expect(el).not.toBeNull();
        expect(el.style.width).toBe("200px");
        expect(el.style.height).toBe("50px");
    });

    it("applies custom class prop", async () => {
        const screen = await render(SkeletonLoader, {
            class: "my-custom-class",
        });

        const el = screen.container.querySelector('[role="status"]');
        expect(el).not.toBeNull();
        expect(el!.className).toContain("my-custom-class");
    });

    it("has shimmer animation class", async () => {
        const screen = await render(SkeletonLoader);

        const el = screen.container.querySelector('[role="status"]');
        expect(el).not.toBeNull();
        expect(el!.className).toContain("skeleton-shimmer");
    });
});
