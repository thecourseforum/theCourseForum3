import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import StatsCardTrio from "./StatsCardTrio.svelte";

describe("StatsCardTrio", () => {
    it("renders all three stats with formatted values and labels", async () => {
        await render(StatsCardTrio, {
            rating: 4.7,
            difficulty: 2.1,
            gpa: 3.85,
        });

        // Rating and Difficulty use decimal1, GPA uses decimal2
        await expect.element(page.getByText("4.7")).toBeInTheDocument();
        await expect.element(page.getByText("2.1")).toBeInTheDocument();
        await expect.element(page.getByText("3.85")).toBeInTheDocument();

        await expect.element(page.getByText("Rating")).toBeInTheDocument();
        await expect.element(page.getByText("Difficulty")).toBeInTheDocument();
        await expect.element(page.getByText("GPA")).toBeInTheDocument();
    });

    it("renders placeholders when all values are null", async () => {
        await render(StatsCardTrio, {
            rating: null,
            difficulty: null,
            gpa: null,
        });

        const dashes = page.getByText("--");
        await expect.element(dashes.first()).toBeInTheDocument();
    });

    it("renders mixed: values for present props and placeholder for null", async () => {
        await render(StatsCardTrio, {
            rating: 4.1,
            difficulty: null,
            gpa: 3.6,
        });

        await expect.element(page.getByText("4.1")).toBeInTheDocument();
        await expect.element(page.getByText("--")).toBeInTheDocument();
        await expect.element(page.getByText("3.60")).toBeInTheDocument();
    });

    it("has role=group with 'Course statistics' aria-label", async () => {
        await render(StatsCardTrio, {
            rating: 3.5,
            difficulty: 3.0,
            gpa: 3.4,
        });

        await expect
            .element(page.getByRole("group", { name: "Course statistics" }))
            .toBeInTheDocument();
    });

    it("renders three StatsCard children in a grid", async () => {
        const screen = await render(StatsCardTrio, {
            rating: 3.2,
            difficulty: 4.3,
            gpa: 3.1,
        });

        // The outer container should have grid classes
        const grid = screen.container.querySelector(".grid.grid-cols-3");
        expect(grid).not.toBeNull();

        // Should contain exactly 3 child StatsCard groups
        const cards = screen.container.querySelectorAll("[role='group']");
        // 1 outer group (Course statistics) + 3 inner groups (individual StatsCards)
        expect(cards.length).toBe(4);
    });

    it("applies correct color classes for excellent values", async () => {
        const screen = await render(StatsCardTrio, {
            rating: 4.7,
            difficulty: 2.1,
            gpa: 3.85,
        });

        // High rating (>=4.0) should get success color
        const successEls = screen.container.querySelectorAll(".text-success");
        // rating 4.7 = success, difficulty 2.1 = success, gpa 3.85 = success
        expect(successEls.length).toBe(3);
    });
});
