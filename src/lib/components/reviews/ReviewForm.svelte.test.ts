import { describe, it, expect, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import ReviewForm from "./ReviewForm.svelte";

const baseUrls = {
    semestersUrl: "/api/semesters",
    instructorsUrl: "/api/instructors",
    duplicateCheckUrl: "/api/duplicate-check",
    zeroHoursCheckUrl: "/api/zero-hours-check",
    submitUrl: "/api/reviews",
};

const mockCourse = {
    id: "cs-2150",
    mnemonic: "CS",
    number: "2150",
    title: "Program and Data Representation",
};

const mockClub = {
    id: "club-42",
    name: "Hoos Coding",
};

describe("ReviewForm", () => {
    it("renders course picker when no course selected", async () => {
        await render(ReviewForm, {
            mode: "course",
            ...baseUrls,
        });

        await expect
            .element(page.getByRole("heading", { name: "Course", exact: true }))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Search and select the course you took."))
            .toBeInTheDocument();
        await expect
            .element(page.getByLabelText("Search for a course"))
            .toBeInTheDocument();
    });

    it("renders club mode heading and displays club name when initialClub provided", async () => {
        await render(ReviewForm, {
            mode: "club",
            initialClub: mockClub,
            initialSemester: { id: "spring-2025", label: "Spring 2025" },
            ...baseUrls,
        });

        await expect.element(page.getByText("Hoos Coding")).toBeInTheDocument();
    });

    it("displays course info when initialCourse is provided", async () => {
        await render(ReviewForm, {
            mode: "course",
            initialCourse: mockCourse,
            ...baseUrls,
        });

        await expect.element(page.getByText(/CS/)).toBeInTheDocument();
        await expect.element(page.getByText(/2150/)).toBeInTheDocument();
        await expect
            .element(page.getByText(/Program and Data Representation/))
            .toBeInTheDocument();
    });

    it("renders all four rating groups and workload fields", async () => {
        await render(ReviewForm, {
            mode: "course",
            initialCourse: mockCourse,
            initialSemester: { id: "fall-2025", label: "Fall 2025" },
            initialInstructor: { id: "1", name: "Dr. Jane Smith" },
            ...baseUrls,
        });

        // Rating groups
        await expect
            .element(
                page.getByRole("group", { name: "Instructor Rating rating" }),
            )
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("group", { name: "Enjoyability rating" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("group", { name: "Difficulty rating" }))
            .toBeInTheDocument();
        await expect
            .element(
                page.getByRole("group", { name: "Recommendability rating" }),
            )
            .toBeInTheDocument();

        // Workload fields
        await expect
            .element(page.getByLabelText("Reading"))
            .toBeInTheDocument();
        await expect
            .element(page.getByLabelText("Writing"))
            .toBeInTheDocument();
        await expect
            .element(page.getByLabelText("Group Work"))
            .toBeInTheDocument();
        await expect
            .element(page.getByLabelText("Homework"))
            .toBeInTheDocument();
    });

    it("submit button is disabled when logistics are incomplete", async () => {
        const screen = await render(ReviewForm, {
            mode: "course",
            initialCourse: mockCourse,
            ...baseUrls,
        });

        const submitBtn = screen.container.querySelector(
            'button[type="submit"]',
        );
        expect(submitBtn).not.toBeNull();
        expect(submitBtn!.hasAttribute("disabled")).toBe(true);
    });

    it("has form with correct aria-label and action", async () => {
        const screen = await render(ReviewForm, {
            mode: "course",
            initialCourse: mockCourse,
            ...baseUrls,
        });

        const form = screen.container.querySelector("form");
        expect(form).not.toBeNull();
        expect(form!.getAttribute("aria-label")).toBe("Write a review");
        expect(form!.getAttribute("action")).toBe("/api/reviews");
    });

    it("renders textarea for review text with correct label and attributes", async () => {
        await render(ReviewForm, {
            mode: "course",
            initialCourse: mockCourse,
            initialSemester: { id: "fall-2025", label: "Fall 2025" },
            initialInstructor: { id: "1", name: "Dr. Jane Smith" },
            ...baseUrls,
        });

        await expect
            .element(page.getByLabelText("Your Review"))
            .toBeInTheDocument();
        await expect
            .element(
                page.getByPlaceholder(
                    "What was the course like? How was the workload? Any tips for future students? (Minimum 200 characters)",
                ),
            )
            .toBeInTheDocument();
    });

    it("shows character count below textarea", async () => {
        await render(ReviewForm, {
            mode: "course",
            initialCourse: mockCourse,
            initialSemester: { id: "fall-2025", label: "Fall 2025" },
            initialInstructor: { id: "1", name: "Dr. Jane Smith" },
            ...baseUrls,
        });

        await expect
            .element(page.getByText("0 characters"))
            .toBeInTheDocument();
    });

    it("shows hint to search different course when course is pre-selected", async () => {
        await render(ReviewForm, {
            mode: "course",
            initialCourse: mockCourse,
            ...baseUrls,
        });

        await expect
            .element(
                page.getByText("Need a different class? Search again below."),
            )
            .toBeInTheDocument();
    });
});

it("prefills an edit, locks only the course, and submits only editable fields", async () => {
    const semester = { id: "2", label: "Spring 2025" };
    const review = {
        text: "I enjoyed this class. ".repeat(12).trim(),
        grade: "A",
        instructorRating: 4,
        difficulty: 2,
        enjoyability: 5,
        recommendability: 4,
        amountReading: 1,
        amountWriting: 0,
        amountHomework: 3,
        amountGroup: 2,
    };
    const submit = vi.fn();
    const screen = await render(ReviewForm, {
        mode: "course",
        ...baseUrls,
        initialCourse: mockCourse,
        initialInstructor: { id: "8", name: "A. Smith" },
        initialSemester: semester,
        edit: {
            review,
            semesters: [
                {
                    ...semester,
                    instructors: [
                        { id: "8", name: "A. Smith" },
                        { id: "9", name: "B. Jones" },
                    ],
                },
            ],
            returnUrl: "/profile/reviews",
        },
        onSubmit: submit,
    });
    expect(screen.container.textContent).not.toContain("Prefer not to share");
    expect(screen.container.querySelector("textarea")?.value).toBe(review.text);
    expect(
        screen.container.querySelector('[aria-label="Search for a course"]'),
    ).toBeNull();
    expect(screen.container.querySelector("a")?.getAttribute("href")).toBe(
        "/profile/reviews",
    );
    const instructor = screen.container.querySelector<HTMLSelectElement>(
        "#logistics-instructor",
    )!;
    expect(instructor.value).toBe("8");
    instructor.value = "9";
    instructor.dispatchEvent(new Event("change", { bubbles: true }));
    expect(submit).not.toHaveBeenCalled();
    await page.getByRole("button", { name: "Save Changes" }).click();
    expect(Object.fromEntries(submit.mock.calls[0][0])).toEqual(
        Object.fromEntries(
            Object.entries({ ...review, semesterId: 2, instructorId: 9 }).map(
                ([k, v]) => [k, String(v)],
            ),
        ),
    );
});
