import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import RatingsPanel from "./RatingsPanel.svelte";

describe("RatingsPanel", () => {
    it("renders the rating, workload, and total-hours rows", async () => {
        await render(RatingsPanel, {
            instructor: 4.5,
            enjoyability: 4.2,
            difficulty: 3.1,
            recommendability: 4.7,
            amountReading: 3.8,
            amountWriting: 2.1,
            amountGroup: 1.5,
            amountHomework: 3.4,
            totalHours: 12.5,
        });

        // tcf2's panel is a flat divider-separated list (no "Ratings"/"Workload"
        // subheaders) — assert the actual rows are present instead.
        await expect.element(page.getByText("Instructor")).toBeInTheDocument();
        await expect.element(page.getByText("Reading")).toBeInTheDocument();
        await expect
            .element(page.getByText("Total Hours / Week"))
            .toBeInTheDocument();
    });

    it("renders all core rating labels and values", async () => {
        await render(RatingsPanel, {
            instructor: 4.5,
            enjoyability: 4.2,
            difficulty: 3.1,
            recommendability: 4.7,
            amountReading: null,
            amountWriting: null,
            amountGroup: null,
            amountHomework: null,
            totalHours: null,
        });

        await expect.element(page.getByText("Instructor")).toBeInTheDocument();
        await expect
            .element(page.getByText("Enjoyability"))
            .toBeInTheDocument();
        await expect.element(page.getByText("Difficulty")).toBeInTheDocument();
        await expect.element(page.getByText("Recommend")).toBeInTheDocument();
        await expect.element(page.getByText("4.5")).toBeInTheDocument();
        await expect.element(page.getByText("4.2")).toBeInTheDocument();
        await expect.element(page.getByText("3.1")).toBeInTheDocument();
        await expect.element(page.getByText("4.7")).toBeInTheDocument();
    });

    it("renders workload labels and values", async () => {
        await render(RatingsPanel, {
            instructor: null,
            enjoyability: null,
            difficulty: null,
            recommendability: null,
            amountReading: 3.8,
            amountWriting: 2.1,
            amountGroup: 1.5,
            amountHomework: 3.4,
            totalHours: null,
        });

        await expect.element(page.getByText("Reading")).toBeInTheDocument();
        await expect.element(page.getByText("Writing")).toBeInTheDocument();
        await expect.element(page.getByText("Group Work")).toBeInTheDocument();
        await expect.element(page.getByText("Other")).toBeInTheDocument();
        await expect.element(page.getByText("3.8")).toBeInTheDocument();
        await expect.element(page.getByText("2.1")).toBeInTheDocument();
        await expect.element(page.getByText("1.5")).toBeInTheDocument();
        await expect.element(page.getByText("3.4")).toBeInTheDocument();
    });

    it("sizes workload bars by their share of the total hours", async () => {
        const screen = await render(RatingsPanel, {
            instructor: null,
            enjoyability: null,
            difficulty: null,
            recommendability: null,
            amountReading: 6,
            amountWriting: 3,
            amountGroup: 0,
            amountHomework: null,
            totalHours: 12,
        });

        const width = (name: string) =>
            screen.container.querySelector<HTMLElement>(
                `[role="progressbar"][aria-label="${name}"] > div`,
            )?.style.width;
        expect(width("Reading: 6.0 out of 12")).toBe("50%");
        expect(width("Writing: 3.0 out of 12")).toBe("25%");
        expect(width("Group Work: 0.0 out of 12")).toBe("0%");
    });

    it("renders a dash for null values", async () => {
        const screen = await render(RatingsPanel, {
            instructor: null,
            enjoyability: null,
            difficulty: null,
            recommendability: null,
            amountReading: null,
            amountWriting: null,
            amountGroup: null,
            amountHomework: null,
            totalHours: null,
        });

        const dashes = [...screen.container.querySelectorAll("span")].filter(
            (span) => span.childElementCount === 0 && span.textContent === "—",
        );
        expect(dashes).toHaveLength(9);
    });

    it("has correct aria region and section labels", async () => {
        await render(RatingsPanel, {
            instructor: 4.0,
            enjoyability: 3.5,
            difficulty: 3.0,
            recommendability: 4.0,
            amountReading: 2.0,
            amountWriting: 2.0,
            amountGroup: 2.0,
            amountHomework: 2.0,
            totalHours: 10.0,
        });

        await expect
            .element(page.getByRole("region", { name: "Ratings breakdown" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("region", { name: "Core ratings" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("region", { name: "Workload" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("region", { name: "Total hours per week" }))
            .toBeInTheDocument();
    });

    it("renders total hours with value and no progress bar", async () => {
        const screen = await render(RatingsPanel, {
            instructor: null,
            enjoyability: null,
            difficulty: null,
            recommendability: null,
            amountReading: null,
            amountWriting: null,
            amountGroup: null,
            amountHomework: null,
            totalHours: 12.5,
        });

        await expect
            .element(page.getByText("Hours", { exact: true }))
            .toBeInTheDocument();
        await expect.element(page.getByText("12.5")).toBeInTheDocument();

        // The total hours section should not have a progressbar
        const hoursSection = screen.container.querySelector(
            '[aria-label="Total hours per week"]',
        );
        expect(hoursSection).not.toBeNull();
        const progressbar = hoursSection!.querySelector('[role="progressbar"]');
        expect(progressbar).toBeNull();
    });
});
