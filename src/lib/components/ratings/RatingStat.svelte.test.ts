import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import RatingStat from "./RatingStat.svelte";

describe("RatingStat", () => {
    it("renders formatted value and label", async () => {
        await render(RatingStat, {
            value: 4.2,
            label: "Rating",
        });

        await expect.element(page.getByText("4.2")).toBeInTheDocument();
        await expect.element(page.getByText("Rating")).toBeInTheDocument();
    });

    it("renders em-dash for null value", async () => {
        await render(RatingStat, {
            value: null,
            label: "GPA",
        });

        await expect.element(page.getByText("—")).toBeInTheDocument();
        await expect.element(page.getByText("GPA")).toBeInTheDocument();
    });

    it("renders decimal2 format when specified", async () => {
        await render(RatingStat, {
            value: 3.75,
            label: "GPA",
            format: "decimal2",
        });

        await expect.element(page.getByText("3.75")).toBeInTheDocument();
    });

    it("applies success color for high rating", async () => {
        const screen = await render(RatingStat, {
            value: 4.5,
            label: "Rating",
            colorScale: "rating",
        });

        const valueEl = screen.container.querySelector(".text-success");
        expect(valueEl).not.toBeNull();
        expect(valueEl!.textContent?.trim()).toBe("4.5");
    });

    it("applies danger color for low difficulty (easy = good)", async () => {
        const screen = await render(RatingStat, {
            value: 4.0,
            label: "Difficulty",
            colorScale: "difficulty",
        });

        const valueEl = screen.container.querySelector(".text-danger");
        expect(valueEl).not.toBeNull();
        expect(valueEl!.textContent?.trim()).toBe("4.0");
    });

    it("uses aria-label with label and value", async () => {
        await render(RatingStat, {
            value: 3.8,
            label: "Rating",
        });

        await expect
            .element(page.getByRole("group", { name: "Rating: 3.8" }))
            .toBeInTheDocument();
    });

    it("applies small size classes when size is sm", async () => {
        const screen = await render(RatingStat, {
            value: 3.5,
            label: "GPA",
            size: "sm",
        });

        // tcf2 .course-card__ratings .rating-stat__value is text-xl/bold (the
        // card context); label stays text-xs (12px), not sub-12px.
        const valueEl = screen.container.querySelector(".text-xl");
        expect(valueEl).not.toBeNull();
        const labelEl = screen.container.querySelector(".text-xs");
        expect(labelEl).not.toBeNull();
    });
});
