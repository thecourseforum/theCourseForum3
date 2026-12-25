import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import RatingBar from "./RatingBar.svelte";

describe("RatingBar", () => {
    it("renders label and formatted value", async () => {
        await render(RatingBar, {
            label: "Instructor",
            value: 4.6,
            max: 5,
            colorVariant: "success",
        });

        await expect.element(page.getByText("Instructor")).toBeInTheDocument();
        await expect.element(page.getByText("4.6")).toBeInTheDocument();
    });

    it("renders an em-dash for null value", async () => {
        await render(RatingBar, {
            label: "Enjoyability",
            value: null,
            max: 5,
            colorVariant: "success",
        });

        await expect
            .element(page.getByText("Enjoyability"))
            .toBeInTheDocument();
        // tcf2 shows "—" for empty rating rows (aria-label keeps "N/A").
        await expect.element(page.getByText("—")).toBeInTheDocument();
    });

    it("applies success fill color class for success variant", async () => {
        const screen = await render(RatingBar, {
            label: "Instructor",
            value: 4.6,
            max: 5,
            colorVariant: "success",
        });

        const fillBar = screen.container.querySelector(".bg-green-500");
        expect(fillBar).not.toBeNull();
    });

    it("applies warning fill color class for warning variant", async () => {
        const screen = await render(RatingBar, {
            label: "Difficulty",
            value: 3.2,
            max: 5,
            colorVariant: "warning",
        });

        const fillBar = screen.container.querySelector(".bg-yellow-500");
        expect(fillBar).not.toBeNull();
    });

    it("applies danger fill color class for danger variant", async () => {
        const screen = await render(RatingBar, {
            label: "Workload",
            value: 4.1,
            max: 5,
            colorVariant: "danger",
            compact: true,
        });

        const fillBar = screen.container.querySelector(".bg-red-500");
        expect(fillBar).not.toBeNull();
    });

    it.each(["success", "warning", "danger"] as const)(
        "doesn't color the number for the %s variant",
        async (colorVariant) => {
            await render(RatingBar, {
                label: "Instructor",
                value: 2.1,
                max: 5,
                colorVariant,
            });

            expect(page.getByText("2.1").element().className).toContain(
                "text-[var(--fg)]",
            );
        },
    );

    it("hides the progress bar when showBar is false", async () => {
        const screen = await render(RatingBar, {
            label: "Total Hours",
            value: 12.5,
            max: 40,
            colorVariant: "warning",
            showBar: false,
        });

        const progressbar = screen.container.querySelector(
            '[role="progressbar"]',
        );
        expect(progressbar).toBeNull();
        await expect.element(page.getByText("12.5")).toBeInTheDocument();
    });

    it("shows progress bar with correct aria attributes", async () => {
        await render(RatingBar, {
            label: "Instructor",
            value: 4.6,
            max: 5,
            colorVariant: "success",
        });

        const progressbar = page.getByRole("progressbar", {
            name: "Instructor: 4.6 out of 5",
        });
        await expect.element(progressbar).toBeInTheDocument();
    });

    it("does not render fill bar when value is null", async () => {
        const screen = await render(RatingBar, {
            label: "Enjoyability",
            value: null,
            max: 5,
            colorVariant: "success",
        });

        // progressbar still exists but no fill bar inside
        const progressbar = screen.container.querySelector(
            '[role="progressbar"]',
        );
        expect(progressbar).not.toBeNull();
        const fillBar = progressbar!.querySelector(".bg-green-500");
        expect(fillBar).toBeNull();
    });

    it("applies compact classes when compact is true", async () => {
        const screen = await render(RatingBar, {
            label: "Workload",
            value: 4.1,
            max: 5,
            colorVariant: "danger",
            compact: true,
        });

        const labelEl = screen.container.querySelector(".text-xs.w-\\[88px\\]");
        expect(labelEl).not.toBeNull();
        expect(labelEl!.textContent?.trim()).toBe("Workload");
    });

    it("applies non-compact classes by default", async () => {
        const screen = await render(RatingBar, {
            label: "Instructor",
            value: 4.6,
            max: 5,
            colorVariant: "success",
        });

        const labelEl = screen.container.querySelector(
            ".text-sm.w-\\[100px\\]",
        );
        expect(labelEl).not.toBeNull();
        expect(labelEl!.textContent?.trim()).toBe("Instructor");
    });

    it("has correct group role with aria-label", async () => {
        await render(RatingBar, {
            label: "Difficulty",
            value: 3.2,
            max: 5,
            colorVariant: "warning",
        });

        await expect
            .element(page.getByRole("group", { name: "Difficulty rating" }))
            .toBeInTheDocument();
    });
});
