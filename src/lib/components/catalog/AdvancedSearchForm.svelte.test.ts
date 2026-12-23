import { describe, it, expect } from "vitest";
import { tick } from "svelte";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import AdvancedSearchForm from "./AdvancedSearchForm.svelte";

const semesterChoices: Array<[string, string]> = [
    ["", "Any"],
    ["fall-2025", "Fall 2025"],
    ["spring-2025", "Spring 2025"],
];

const schoolChoices: Array<[string, string]> = [
    ["", "Any"],
    ["engr", "School of Engineering"],
    ["arts", "College of Arts & Sciences"],
];

const subjectChoices: Array<[string, string]> = [
    ["", "Any"],
    ["CS", "Computer Science"],
    ["MATH", "Mathematics"],
];

const sortChoices: Array<[string, string]> = [
    ["", "Default"],
    ["rating", "Rating (High to Low)"],
    ["difficulty", "Difficulty (Low to High)"],
];

const disciplineChoices: Array<[string, string]> = [
    ["", "Any"],
    ["hum", "Humanities"],
    ["eng", "Engineering"],
];

const daysChoices: Array<[string, string]> = [
    ["", "Any"],
    ["mwf", "MWF"],
    ["tr", "TR"],
];

const baseProps = {
    action: "/browse",
    semesterChoices,
    schoolChoices,
    subjectChoices,
    sortChoices,
    disciplineChoices,
    daysChoices,
};

describe("AdvancedSearchForm", () => {
    it("renders a form with correct action and aria-label", async () => {
        const screen = await render(AdvancedSearchForm, baseProps);

        const form = screen.container.querySelector("form");
        expect(form).not.toBeNull();
        expect(form!.getAttribute("action")).toBe("/browse");
        expect(form!.getAttribute("method")).toBe("GET");
        expect(form!.getAttribute("aria-label")).toBe("Advanced course search");
    });

    it("renders the three primary filter labels (Term, Department, Subject)", async () => {
        await render(AdvancedSearchForm, baseProps);

        await expect.element(page.getByText("Term")).toBeInTheDocument();
        await expect.element(page.getByText("Department")).toBeInTheDocument();
        await expect.element(page.getByText("Subject")).toBeInTheDocument();
    });

    it("does not show advanced filters by default", async () => {
        const screen = await render(AdvancedSearchForm, baseProps);

        // Advanced filter section should not exist
        const advancedSection =
            screen.container.querySelector("#advanced-filters");
        expect(advancedSection).not.toBeNull();
        expect(advancedSection!.hasAttribute("hidden")).toBe(true);

        // The toggle button should indicate collapsed state
        const toggleBtn = screen.container.querySelector(
            'button[aria-expanded="false"]',
        );
        expect(toggleBtn).not.toBeNull();
    });

    it("shows advanced filters when hasAdvancedParams is true", async () => {
        const screen = await render(AdvancedSearchForm, {
            ...baseProps,
            hasAdvancedParams: true,
        });

        // Advanced filter section should exist
        const advancedSection =
            screen.container.querySelector("#advanced-filters");
        expect(advancedSection).not.toBeNull();

        // The toggle button should indicate expanded state
        const toggleBtn = screen.container.querySelector(
            'button[aria-expanded="true"]',
        );
        expect(toggleBtn).not.toBeNull();

        // Advanced labels should be visible
        await expect.element(page.getByText("Sort By")).toBeInTheDocument();
        await expect.element(page.getByText("Discipline")).toBeInTheDocument();
        await expect
            .element(page.getByText("Days & Times"))
            .toBeInTheDocument();
    });

    it("toggles advanced filters on button click", async () => {
        const screen = await render(AdvancedSearchForm, baseProps);

        // Initially closed
        expect(
            screen.container
                .querySelector("#advanced-filters")!
                .hasAttribute("hidden"),
        ).toBe(true);

        // Click the toggle button
        const toggleBtn = page.getByText("Advanced");
        await toggleBtn.click();

        // Now advanced section should appear
        const advancedSection =
            screen.container.querySelector("#advanced-filters");
        expect(advancedSection).not.toBeNull();
        await expect.element(page.getByText("Sort By")).toBeInTheDocument();
    });

    it("renders hidden inputs with correct names for form submission", async () => {
        const screen = await render(AdvancedSearchForm, {
            ...baseProps,
            hasAdvancedParams: true,
        });

        // Each ComboDropdown renders a hidden input with the name attribute
        const hiddenInputs = screen.container.querySelectorAll(
            'input[type="hidden"]',
        );
        const names = Array.from(hiddenInputs).map((el) =>
            el.getAttribute("name"),
        );

        expect(names).toContain("semester");
        expect(names).toContain("school");
        expect(names).toContain("subject");
        expect(names).toContain("sort");
        expect(names).toContain("discipline");
        expect(names).toContain("days");
    });

    it("pre-fills values from the values prop", async () => {
        const screen = await render(AdvancedSearchForm, {
            ...baseProps,
            values: { semester: "fall-2025", subject: "CS" },
        });

        // Hidden inputs should have the pre-filled values
        const semesterInput = screen.container.querySelector(
            'input[type="hidden"][name="semester"]',
        ) as HTMLInputElement | null;
        expect(semesterInput).not.toBeNull();
        expect(semesterInput!.value).toBe("fall-2025");

        const subjectInput = screen.container.querySelector(
            'input[type="hidden"][name="subject"]',
        ) as HTMLInputElement | null;
        expect(subjectInput).not.toBeNull();
        expect(subjectInput!.value).toBe("CS");
    });
});

describe("browse range validation", () => {
    it.each([
        [
            "units_min",
            "units_max",
            "4",
            "3",
            "please make sure the max units are greater than or equal to the min units",
        ],
        [
            "start_time",
            "end_time",
            "13:00",
            "12:00",
            "please make sure the end time is later than the start time",
        ],
        [
            "start_time",
            "end_time",
            "12:00",
            "12:00",
            "please make sure the end time is later than the start time",
        ],
    ])(
        "blocks conflicting %s/%s with inline errors",
        async (minName, maxName, min, max, message) => {
            const screen = await render(AdvancedSearchForm, {
                ...baseProps,
                hasAdvancedParams: true,
            });
            const form = screen.container.querySelector("form")!;
            const lower = form.querySelector<HTMLInputElement>(
                `[name="${minName}"]`,
            )!;
            const upper = form.querySelector<HTMLInputElement>(
                `[name="${maxName}"]`,
            )!;
            lower.value = min;
            upper.value = max;
            lower.dispatchEvent(new Event("input", { bubbles: true }));
            upper.dispatchEvent(new Event("input", { bubbles: true }));
            await tick();
            expect(form.querySelector('[role="alert"]')).toBeNull();

            const submit = new Event("submit", {
                bubbles: true,
                cancelable: true,
            });
            form.dispatchEvent(submit);
            await tick();
            expect(submit.defaultPrevented).toBe(true);
            await expect.element(page.getByText(message)).toBeVisible();
            for (const input of [lower, upper]) {
                expect(input.getAttribute("aria-invalid")).toBe("true");
                expect(input.classList.contains("border-red-500")).toBe(true);
                expect(input.getAttribute("aria-describedby")).toContain(
                    "error",
                );
            }

            // Clear one side: one-sided searches are allowed and errors disappear.
            upper.value = "";
            upper.dispatchEvent(new Event("input", { bubbles: true }));
            await tick();
            expect(form.querySelector('[role="alert"]')).toBeNull();
            expect(lower.getAttribute("aria-invalid")).toBe("false");
            const retry = new Event("submit", {
                bubbles: true,
                cancelable: true,
            });
            form.dispatchEvent(retry);
            expect(retry.defaultPrevented).toBe(false);
        },
    );

    it("shows both conflicts and allows submission after both are corrected", async () => {
        const screen = await render(AdvancedSearchForm, {
            ...baseProps,
            hasAdvancedParams: true,
        });
        const form = screen.container.querySelector("form")!;
        async function fill(name: string, value: string) {
            const input = form.querySelector<HTMLInputElement>(
                `[name="${name}"]`,
            )!;
            input.value = value;
            input.dispatchEvent(new Event("input", { bubbles: true }));
            await tick();
        }
        await fill("units_min", "4");
        await fill("units_max", "2");
        await fill("start_time", "13:00");
        await fill("end_time", "12:00");
        const submit = new Event("submit", { bubbles: true, cancelable: true });
        form.dispatchEvent(submit);
        await tick();
        expect(submit.defaultPrevented).toBe(true);
        expect(form.querySelectorAll('[role="alert"]')).toHaveLength(2);

        await fill("units_max", "5");
        await fill("end_time", "14:00");
        expect(form.querySelectorAll('[role="alert"]')).toHaveLength(0);
        const retry = new Event("submit", { bubbles: true, cancelable: true });
        form.dispatchEvent(retry);
        expect(retry.defaultPrevented).toBe(false);
    });
});

describe("clearing browse filters", () => {
    it.each([false, true])(
        "clears saved and newly edited fields (prefilled: %s)",
        async (prefilled) => {
            const values = {
                semester: "fall-2025",
                school: "engr",
                subject: "CS",
                sort: "rating",
                course_number: "2100",
                title: "Algorithms",
                min_gpa: "3.5",
                component: "Lecture",
                instructor: "Wilson",
                description: "Computing",
                units_min: "4",
                units_max: "2",
                start_time: "13:00",
                end_time: "12:00",
                open_sections: "on",
                days: "mwf",
                discipline: "eng",
            };
            const screen = await render(AdvancedSearchForm, {
                ...baseProps,
                hasAdvancedParams: true,
                values: prefilled ? values : {},
            });
            let form = screen.container.querySelector("form")!;
            // Also exercise controls whose local edits aren't bound back to the
            // parent's initial value (FormField) and dropdown search text.
            for (const [name, value] of Object.entries(values)) {
                const input = form.querySelector<HTMLInputElement>(
                    `input[name="${name}"]`,
                );
                if (
                    input &&
                    input.type !== "hidden" &&
                    input.type !== "checkbox"
                ) {
                    input.value = value;
                    input.dispatchEvent(new Event("input", { bubbles: true }));
                }
            }
            const term =
                form.querySelector<HTMLInputElement>('[role="combobox"]')!;
            term.value = "Unselected dropdown search";
            term.dispatchEvent(new Event("input", { bubbles: true }));
            if (!prefilled) {
                for (const checkbox of form.querySelectorAll<HTMLInputElement>(
                    'input[type="checkbox"]',
                )) {
                    checkbox.click();
                }
            }
            await tick();
            form.dispatchEvent(
                new Event("submit", { bubbles: true, cancelable: true }),
            );
            await tick();
            expect(form.querySelectorAll('[role="alert"]')).toHaveLength(2);

            const clear = page.getByRole("link", {
                name: "Clear",
                exact: true,
            });
            // Keep the component test on this page; production still follows /browse
            // to remove URL filters and return from results to the school grid.
            form.querySelector("a")!.addEventListener("click", (event) =>
                event.preventDefault(),
            );
            await clear.click();
            await tick();
            form = screen.container.querySelector("form")!;
            for (const input of form.querySelectorAll<HTMLInputElement>(
                "input[name]",
            )) {
                if (input.type === "checkbox")
                    expect(input.checked).toBe(false);
                else expect(input.value, input.name).toBe("");
            }
            for (const checkbox of form.querySelectorAll<HTMLInputElement>(
                'input[type="checkbox"]',
            )) {
                expect(checkbox.checked).toBe(false);
            }
            expect(form.querySelectorAll('[role="alert"]')).toHaveLength(0);
            expect(form.querySelectorAll('[aria-invalid="true"]')).toHaveLength(
                0,
            );
            expect(
                form.querySelector<HTMLInputElement>('[role="combobox"]')!
                    .value,
            ).not.toBe("Unselected dropdown search");
            expect(form.querySelector("a")!.getAttribute("href")).toBe(
                "/browse",
            );
            const submit = new Event("submit", {
                bubbles: true,
                cancelable: true,
            });
            form.dispatchEvent(submit);
            expect(submit.defaultPrevented).toBe(false);
        },
    );
});

it("allows an exact units range without an inline error", async () => {
    const screen = await render(AdvancedSearchForm, {
        ...baseProps,
        hasAdvancedParams: true,
        values: { units_min: "3", units_max: "3" },
    });
    const form = screen.container.querySelector("form")!;
    const event = new Event("submit", { bubbles: true, cancelable: true });
    form.dispatchEvent(event);
    await tick();
    expect(event.defaultPrevented).toBe(false);
    expect(form.querySelector('[role="alert"]')).toBeNull();
    expect(form.querySelector('[aria-invalid="true"]')).toBeNull();
});

it("keeps every advanced filter in the submission when collapsed and reopened", async () => {
    const screen = await render(AdvancedSearchForm, {
        ...baseProps,
        hasAdvancedParams: true,
    });
    const form = screen.container.querySelector("form")!;
    for (const [name, value] of Object.entries({
        component: "Lab",
        instructor: "Wilson",
        description: "Computing",
        units_min: "3",
        units_max: "3",
        start_time: "09:00",
        end_time: "12:00",
    })) {
        const input = form.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
        input.value = value;
        input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    for (const checkbox of form.querySelectorAll<HTMLInputElement>(
        'input[type="checkbox"]',
    ))
        checkbox.click();
    await tick();
    const before = [...new FormData(form).entries()];
    await page.getByRole("button", { name: "Advanced", exact: true }).click();
    expect(
        form.querySelector("#advanced-filters")!.hasAttribute("hidden"),
    ).toBe(true);
    expect([...new FormData(form).entries()]).toEqual(before);
    await page.getByRole("button", { name: "Advanced", exact: true }).click();
    expect([...new FormData(form).entries()]).toEqual(before);
});

it("opens Advanced to reveal range errors when submitted while collapsed", async () => {
    const screen = await render(AdvancedSearchForm, {
        ...baseProps,
        values: { units_min: "4", units_max: "2" },
    });
    const form = screen.container.querySelector("form")!;
    const event = new Event("submit", { bubbles: true, cancelable: true });
    form.dispatchEvent(event);
    await tick();
    expect(event.defaultPrevented).toBe(true);
    expect(
        form.querySelector("#advanced-filters")!.hasAttribute("hidden"),
    ).toBe(false);
    await expect
        .element(
            page.getByText(
                "please make sure the max units are greater than or equal to the min units",
            ),
        )
        .toBeVisible();
});
