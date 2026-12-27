import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import ReviewLogisticsGrid from "./ReviewLogisticsGrid.svelte";

const semesters = [
    { id: "fall-2025", label: "Fall 2025" },
    { id: "spring-2025", label: "Spring 2025" },
    { id: "fall-2024", label: "Fall 2024" },
];

const instructors = [
    { id: "1", name: "Smith, Jane" },
    { id: "2", name: "Doe, John" },
    { id: "3", name: "Johnson, Alice" },
];

describe("ReviewLogisticsGrid", () => {
    it("renders semester dropdown with correct label in course mode", async () => {
        await render(ReviewLogisticsGrid, {
            mode: "course",
            semesters,
        });

        await expect
            .element(page.getByLabelText("When did you take this?"))
            .toBeInTheDocument();
        await expect.element(page.getByText("Fall 2025")).toBeInTheDocument();
        await expect.element(page.getByText("Spring 2025")).toBeInTheDocument();
    });

    it("shows instructor field in course mode but hides it in club mode", async () => {
        const { container: courseContainer } = await render(
            ReviewLogisticsGrid,
            {
                mode: "course",
                semesters,
                instructors,
                selectedSemester: "fall-2025",
            },
        );

        expect(
            courseContainer.querySelector("#logistics-instructor"),
        ).not.toBeNull();

        const { container: clubContainer } = await render(ReviewLogisticsGrid, {
            mode: "club",
            semesters,
            selectedSemester: "fall-2025",
        });

        expect(clubContainer.querySelector("#logistics-instructor")).toBeNull();
    });

    it("disables instructor dropdown when no semester is selected", async () => {
        await render(ReviewLogisticsGrid, {
            mode: "course",
            semesters,
            instructors,
            selectedSemester: "",
        });

        const instructorSelect = page.getByLabelText("Instructor");
        await expect.element(instructorSelect).toBeDisabled();
    });

    it("shows loading state when instructors is undefined and semester selected", async () => {
        const screen = await render(ReviewLogisticsGrid, {
            mode: "course",
            semesters,
            instructors: undefined,
            selectedSemester: "fall-2025",
        });

        await expect.element(page.getByText("Loading...")).toBeInTheDocument();
        // Spinner should be visible
        const spinner = screen.container.querySelector(".animate-spin");
        expect(spinner).not.toBeNull();
    });

    it("shows error message and marks instructor field as invalid", async () => {
        const screen = await render(ReviewLogisticsGrid, {
            mode: "course",
            semesters,
            instructors,
            selectedSemester: "fall-2025",
            error: "Could not load instructors. Please try again.",
        });

        await expect
            .element(
                page.getByText("Could not load instructors. Please try again."),
            )
            .toBeInTheDocument();

        const instructorSelect = screen.container.querySelector(
            "#logistics-instructor",
        );
        expect(instructorSelect?.getAttribute("aria-invalid")).toBe("true");
    });

    it("uses correct aria-label based on mode", async () => {
        await render(ReviewLogisticsGrid, {
            mode: "course",
            semesters,
        });

        await expect
            .element(page.getByRole("group", { name: "Course logistics" }))
            .toBeInTheDocument();
    });

    it("applies disabled state to fieldset when disabled prop is true", async () => {
        const screen = await render(ReviewLogisticsGrid, {
            mode: "course",
            semesters,
            disabled: true,
        });

        const fieldset = screen.container.querySelector("fieldset");
        expect(fieldset).not.toBeNull();
        expect(fieldset!.disabled).toBe(true);
    });

    it("shows 'Select a course first' in both dropdowns when disabled", async () => {
        await render(ReviewLogisticsGrid, {
            mode: "course",
            semesters,
            disabled: true,
        });

        await expect
            .element(page.getByLabelText("When did you take this?"))
            .toHaveTextContent("Select a course first");
        await expect
            .element(page.getByLabelText("Instructor"))
            .toHaveTextContent("Select a course first");
    });

    it("keeps a preselected instructor visible when no course is picked", async () => {
        const screen = await render(ReviewLogisticsGrid, {
            mode: "course",
            semesters,
            instructors: [instructors[0]],
            selectedInstructor: "1",
            disabled: true,
        });

        const select = screen.container.querySelector<HTMLSelectElement>(
            "#logistics-instructor",
        );
        expect(select!.selectedOptions[0]?.textContent).toBe("Smith, Jane");
    });

    it("asks for a term before loading instructors", async () => {
        const screen = await render(ReviewLogisticsGrid, {
            mode: "course",
            semesters,
            instructors: undefined,
            selectedSemester: "",
        });

        await expect
            .element(page.getByLabelText("Instructor"))
            .toHaveTextContent("Select a term first");
        expect(screen.container.querySelector(".animate-spin")).toBeNull();
    });

    it("shows 'Loading terms...' when loading is true", async () => {
        await render(ReviewLogisticsGrid, {
            mode: "course",
            semesters,
            loading: true,
        });

        await expect
            .element(page.getByText("Loading terms..."))
            .toBeInTheDocument();
    });

    it("shows club mode label 'When did you join?'", async () => {
        await render(ReviewLogisticsGrid, {
            mode: "club",
            semesters,
        });

        await expect
            .element(page.getByLabelText("When did you join?"))
            .toBeInTheDocument();
    });
});
