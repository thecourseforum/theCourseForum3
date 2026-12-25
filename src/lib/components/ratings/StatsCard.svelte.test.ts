import "../../../app.css";
import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import StatsCard from "./StatsCard.svelte";

describe("StatsCard", () => {
    it("renders formatted value (decimal1) and label", async () => {
        await render(StatsCard, {
            value: 4.5,
            label: "Instructor Rating",
            format: "decimal1",
            colorScale: "rating",
        });

        await expect.element(page.getByText("4.5")).toBeInTheDocument();
        await expect
            .element(page.getByText("Instructor Rating"))
            .toBeInTheDocument();
    });

    it("renders decimal2 format for GPA", async () => {
        await render(StatsCard, {
            value: 3.85,
            label: "Average GPA",
            format: "decimal2",
            colorScale: "gpa",
        });

        await expect.element(page.getByText("3.85")).toBeInTheDocument();
        await expect.element(page.getByText("Average GPA")).toBeInTheDocument();
    });

    it("renders double-dash placeholder for null value", async () => {
        await render(StatsCard, {
            value: null,
            label: "Instructor Rating",
            format: "decimal1",
            colorScale: "rating",
        });

        await expect.element(page.getByText("--")).toBeInTheDocument();
    });

    it("keeps the placeholder on one line in a narrow card", async () => {
        const screen = await render(StatsCard, {
            value: null,
            label: "GPA",
            format: "decimal2",
            colorScale: "gpa",
        });
        screen.container.style.width = "60px";

        const valueEl = screen.getByText("--").element() as HTMLElement;
        const lineHeight = parseFloat(getComputedStyle(valueEl).lineHeight);
        expect(valueEl.offsetHeight).toBeLessThan(lineHeight * 1.5);
    });

    it("applies success color class for high rating", async () => {
        const screen = await render(StatsCard, {
            value: 4.5,
            label: "Rating",
            format: "decimal1",
            colorScale: "rating",
        });

        const valueEl = screen.container.querySelector(
            ".text-\\[var\\(--success\\)\\]",
        );
        expect(valueEl).not.toBeNull();
        expect(valueEl!.textContent?.trim()).toBe("4.5");
    });

    it("applies warning color class for average rating", async () => {
        const screen = await render(StatsCard, {
            value: 3.2,
            label: "Rating",
            format: "decimal1",
            colorScale: "rating",
        });

        const valueEl = screen.container.querySelector(
            ".text-\\[var\\(--warning\\)\\]",
        );
        expect(valueEl).not.toBeNull();
        expect(valueEl!.textContent?.trim()).toBe("3.2");
    });

    it("applies danger color for high difficulty (hard = bad)", async () => {
        const screen = await render(StatsCard, {
            value: 4.2,
            label: "Difficulty",
            format: "decimal1",
            colorScale: "difficulty",
        });

        const valueEl = screen.container.querySelector(
            ".text-\\[var\\(--danger\\)\\]",
        );
        expect(valueEl).not.toBeNull();
        expect(valueEl!.textContent?.trim()).toBe("4.2");
    });

    it("keeps the value color without a tinted background", async () => {
        const screen = await render(StatsCard, {
            value: 4.5,
            label: "Rating",
            format: "decimal1",
            colorScale: "rating",
        });

        const valueEl = screen.getByText("4.5").element();
        expect(valueEl.classList.contains("text-[var(--success)]")).toBe(true);
        expect(valueEl.className).not.toMatch(/(^|[\s:])bg-/);
    });

    it("uses aria-label combining label and formatted value", async () => {
        await render(StatsCard, {
            value: 3.85,
            label: "Average GPA",
            format: "decimal2",
            colorScale: "gpa",
        });

        await expect
            .element(page.getByRole("group", { name: "Average GPA: 3.85" }))
            .toBeInTheDocument();
    });

    it("uses aria-label with double-dash for null value", async () => {
        await render(StatsCard, {
            value: null,
            label: "Rating",
            format: "decimal1",
            colorScale: "rating",
        });

        await expect
            .element(page.getByRole("group", { name: "Rating: --" }))
            .toBeInTheDocument();
    });
});
