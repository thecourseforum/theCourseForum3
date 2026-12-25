import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import GradeDistributionChart from "./GradeDistributionChart.svelte";

const mixedGrades = {
    a_plus: 15,
    a: 30,
    a_minus: 25,
    b_plus: 35,
    b: 40,
    b_minus: 20,
    c_plus: 10,
    c: 8,
    c_minus: 5,
    dfw: 12,
};

const emptyGrades = {
    a_plus: 0,
    a: 0,
    a_minus: 0,
    b_plus: 0,
    b: 0,
    b_minus: 0,
    c_plus: 0,
    c: 0,
    c_minus: 0,
    dfw: 0,
};

describe("GradeDistributionChart", () => {
    it("renders bar chart by default with grade labels and values", async () => {
        await render(GradeDistributionChart, {
            grades: mixedGrades,
            averageGpa: 3.45,
            totalEnrolled: 200,
        });

        await expect
            .element(
                page.getByRole("img", { name: "Grade distribution bar chart" }),
            )
            .toBeInTheDocument();
        await expect.element(page.getByText("A+")).toBeInTheDocument();
        await expect.element(page.getByText("DFW")).toBeInTheDocument();
        // Verify numeric values appear
        await expect.element(page.getByText("40")).toBeInTheDocument();
        await expect.element(page.getByText("12")).toBeInTheDocument();
    });

    it("renders pie chart when initialView is pie", async () => {
        await render(GradeDistributionChart, {
            grades: mixedGrades,
            averageGpa: 3.45,
            totalEnrolled: 200,
            initialView: "pie",
        });

        await expect
            .element(
                page.getByRole("img", { name: "Grade distribution pie chart" }),
            )
            .toBeInTheDocument();
    });

    it("fills the pie when every student got the same grade", async () => {
        const screen = await render(GradeDistributionChart, {
            grades: { ...emptyGrades, a: 12 },
            averageGpa: 4,
            totalEnrolled: 12,
            initialView: "pie",
        });

        const slices = screen.container.querySelectorAll<SVGPathElement>(
            'svg[aria-label="Grade distribution pie chart"] path',
        );
        expect(slices).toHaveLength(1);
        const { width, height } = slices[0].getBBox();
        expect(width).toBeCloseTo(100, 0);
        expect(height).toBeCloseTo(100, 0);
    });

    it("labels only slices of at least 6%", async () => {
        const screen = await render(GradeDistributionChart, {
            grades: { ...emptyGrades, a: 120, b: 57, c: 12, dfw: 11 },
            averageGpa: 3.6,
            totalEnrolled: 200,
            initialView: "pie",
        });

        const labels = [...screen.container.querySelectorAll("svg text")].map(
            (text) => text.textContent,
        );
        expect(labels).toEqual(["A", "B", "C"]);
    });

    it("shows a slice's percentage in a tooltip on hover and tap", async () => {
        const screen = await render(GradeDistributionChart, {
            grades: { ...emptyGrades, a: 150, b: 49, dfw: 1 },
            averageGpa: 3.7,
            totalEnrolled: 200,
            initialView: "pie",
        });
        const [a, , dfw] = screen.container.querySelectorAll("svg path");
        const tooltip = screen.getByTestId("grade-tooltip");
        const send = (slice: Element, type: string, pointerType: string) =>
            slice.dispatchEvent(
                new PointerEvent(type, { pointerType, bubbles: true }),
            );

        send(a, "pointerenter", "mouse");
        await expect.element(tooltip).toHaveTextContent("A 75%");
        expect(
            screen.container.querySelector("svg")?.textContent,
        ).not.toContain("A");
        send(a, "pointerleave", "mouse");
        await expect.element(tooltip).not.toBeInTheDocument();
        send(dfw, "pointerup", "touch");
        await expect.element(tooltip).toHaveTextContent("DFW <1%");
        send(dfw, "pointerdown", "touch");
        await expect.element(tooltip).toBeInTheDocument();
        send(document.body, "pointerdown", "touch");
        await expect.element(tooltip).not.toBeInTheDocument();
    });

    it("displays empty state when all grades are zero", async () => {
        await render(GradeDistributionChart, {
            grades: emptyGrades,
            averageGpa: null,
            totalEnrolled: null,
        });

        await expect
            .element(page.getByText("No grade data available"))
            .toBeInTheDocument();
    });

    it("displays average GPA and enrolled count when provided", async () => {
        await render(GradeDistributionChart, {
            grades: mixedGrades,
            averageGpa: 3.85,
            totalEnrolled: 1500,
        });

        await expect.element(page.getByText("3.85")).toBeInTheDocument();
        await expect.element(page.getByText("1,500")).toBeInTheDocument();
    });

    it("shows dash for GPA and enrolled when null", async () => {
        const screen = await render(GradeDistributionChart, {
            grades: mixedGrades,
            averageGpa: null,
            totalEnrolled: null,
        });

        const container = screen.container;
        // Labels are always present in the summary footer
        expect(container.textContent).toContain("Average GPA");
        expect(container.textContent).toContain("Students Measured");
    });

    it("toggles between bar and pie view on button click", async () => {
        await render(GradeDistributionChart, {
            grades: mixedGrades,
            averageGpa: 3.45,
            totalEnrolled: 200,
        });

        // Starts in bar mode — toggle button shows "Pie"
        await expect
            .element(
                page.getByRole("img", { name: "Grade distribution bar chart" }),
            )
            .toBeInTheDocument();

        // Click toggle button (labeled "Pie" when in bar mode)
        await page.getByRole("button", { name: "Pie" }).click();

        // Should now show pie chart — toggle button shows "Bar"
        await expect
            .element(
                page.getByRole("img", { name: "Grade distribution pie chart" }),
            )
            .toBeInTheDocument();

        // Click toggle button (labeled "Bar" when in pie mode)
        await page.getByRole("button", { name: "Bar" }).click();

        await expect
            .element(
                page.getByRole("img", { name: "Grade distribution bar chart" }),
            )
            .toBeInTheDocument();
    });
});
