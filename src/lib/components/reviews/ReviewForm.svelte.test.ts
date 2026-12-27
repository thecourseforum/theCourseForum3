import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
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

describe("ReviewForm instructor", () => {
    const smith = { id: 1, fullName: "Jane Smith" };
    const jones = { id: 2, fullName: "Amy Jones" };
    const otherCourse = {
        id: 9,
        mnemonic: "MATH",
        number: 1310,
        title: "Calculus I",
    };
    const taughtBy: Record<string, (typeof smith)[]> = {
        "10": [smith, jones],
        "20": [jones],
    };

    const term = () => page.getByLabelText("When did you take this?");
    const instructor = () => page.getByLabelText("Instructor", { exact: true });

    async function renderPrefilled() {
        vi.spyOn(window, "fetch").mockImplementation(async (input) => {
            const url = new URL(String(input), location.origin);
            if (url.pathname === "/api/search")
                return Response.json({ courses: [otherCourse] });
            if (url.pathname === "/api/semesters")
                return Response.json({
                    semesters: [
                        { id: 10, label: "Fall 2025" },
                        { id: 20, label: "Spring 2025" },
                    ],
                });
            return Response.json({
                instructors: taughtBy[url.searchParams.get("semester")!],
            });
        });
        await render(ReviewForm, {
            mode: "course",
            initialCourse: mockCourse,
            initialInstructor: { id: "1", name: "Jane Smith" },
            ...baseUrls,
        });
    }

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("keeps the prefilled instructor in a term they taught", async () => {
        await renderPrefilled();

        await term().selectOptions("Fall 2025");

        await expect.element(instructor()).toBeEnabled();
        await expect.element(instructor()).toHaveValue("1");
        await expect.element(page.getByLabelText("Your Review")).toBeEnabled();
    });

    it("clears the prefilled instructor in a term they didn't teach", async () => {
        await renderPrefilled();

        await term().selectOptions("Spring 2025");

        await expect.element(instructor()).toBeEnabled();
        await expect.element(instructor()).toHaveValue("");
        await expect.element(page.getByLabelText("Your Review")).toBeDisabled();

        await term().selectOptions("Fall 2025");
        await expect.element(instructor()).toHaveValue("1");
    });

    it("keeps an instructor the user picked when the term changes", async () => {
        await renderPrefilled();
        await term().selectOptions("Fall 2025");
        await expect.element(instructor()).toBeEnabled();
        await instructor().selectOptions("Amy Jones");

        await term().selectOptions("Spring 2025");

        await expect.element(instructor()).toBeEnabled();
        await expect.element(instructor()).toHaveValue("2");
    });

    it("clears the instructor when the course changes", async () => {
        await renderPrefilled();
        await page.getByLabelText("Search for a course").fill("MATH");
        await page.getByRole("button", { name: /MATH/ }).click();

        await term().selectOptions("Fall 2025");

        await expect.element(instructor()).toBeEnabled();
        await expect.element(instructor()).toHaveValue("");
    });
});

describe("ReviewForm slow replies", () => {
    const replies: Record<string, PromiseWithResolvers<Response>> = {};
    const reply = (key: string) =>
        (replies[key] ??= Promise.withResolvers<Response>());
    const instructors = (id: number, fullName: string) =>
        Response.json({ instructors: [{ id, fullName }] });
    const terms = (id: number, label: string) =>
        Response.json({ semesters: [{ id, label }] });

    const term = () => page.getByLabelText("When did you take this?");
    const instructor = () => page.getByLabelText("Instructor", { exact: true });
    const settle = () => new Promise((resolve) => setTimeout(resolve, 50));

    beforeEach(async () => {
        for (const key of Object.keys(replies)) delete replies[key];
        vi.spyOn(window, "fetch").mockImplementation((input) => {
            const url = new URL(String(input), location.origin);
            if (url.pathname === "/api/search")
                return Promise.resolve(
                    Response.json({
                        courses: [
                            {
                                id: 9,
                                mnemonic: "MATH",
                                number: 1310,
                                title: "Calculus I",
                            },
                        ],
                    }),
                );
            const course = url.searchParams.get("course");
            const semester = url.searchParams.get("semester");
            return reply(semester ?? `terms ${course}`).promise;
        });
        await render(ReviewForm, {
            mode: "course",
            initialCourse: mockCourse,
            ...baseUrls,
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    async function pickOtherCourse() {
        await page.getByLabelText("Search for a course").fill("MATH");
        await page.getByRole("button", { name: /MATH/ }).click();
    }

    async function pickBothTerms() {
        reply("terms cs-2150").resolve(
            Response.json({
                semesters: [
                    { id: 10, label: "Fall 2025" },
                    { id: 20, label: "Spring 2025" },
                ],
            }),
        );
        await term().selectOptions("Fall 2025");
        await term().selectOptions("Spring 2025");
        reply("20").resolve(instructors(2, "Amy Jones"));
        await expect.element(instructor()).toHaveTextContent("Amy Jones");
    }

    it("ignores the instructors of a term picked earlier", async () => {
        await pickBothTerms();

        reply("10").resolve(instructors(1, "Jane Smith"));
        await settle();

        expect(instructor().element().textContent).toContain("Amy Jones");
        expect(instructor().element().textContent).not.toContain("Jane Smith");
    });

    it.each([
        [
            "an error reply",
            () => reply("10").resolve(new Response("", { status: 500 })),
        ],
        [
            "a network failure",
            () => reply("10").reject(new TypeError("failed")),
        ],
    ])("ignores %s for a term picked earlier", async (_name, fail) => {
        await pickBothTerms();

        fail();
        await settle();

        expect(instructor().element().textContent).toContain("Amy Jones");
        expect(page.getByRole("alert").query()).toBeNull();
    });

    it("ignores the instructors of a course picked earlier", async () => {
        reply("terms cs-2150").resolve(terms(10, "Fall 2025"));
        await term().selectOptions("Fall 2025");
        await pickOtherCourse();

        reply("10").resolve(instructors(1, "Jane Smith"));
        await settle();

        expect(instructor().element().textContent).not.toContain("Jane Smith");
    });

    it("ignores the terms of a course picked earlier", async () => {
        await pickOtherCourse();
        reply("terms 9").resolve(terms(30, "Fall 2024"));
        await expect.element(term()).toHaveTextContent("Fall 2024");

        reply("terms cs-2150").resolve(terms(10, "Fall 2025"));
        await settle();

        expect(term().element().textContent).toContain("Fall 2024");
        expect(term().element().textContent).not.toContain("Fall 2025");
    });

    it("keeps loading when the terms of an earlier course arrive first", async () => {
        await pickOtherCourse();

        reply("terms cs-2150").resolve(terms(10, "Fall 2025"));
        await settle();

        expect(term().element().textContent).toContain("Loading terms...");
    });
});
