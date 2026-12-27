import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import SearchPage from "../../../routes/search/+page.svelte";

function results(
    q: string,
    defaultTab: "courses" | "instructors",
    pageNumber = 1,
) {
    return {
        data: {
            q,
            mode: "courses",
            page: pageNumber,
            totalPages: 2,
            totalCourses: 16,
            defaultTab,
            results: { courses: [], instructors: [], subdepartments: [] },
        },
    };
}

const tab = (name: RegExp) => page.getByRole("tab", { name });
const selected = ["aria-selected", "true"] as const;

describe("search page tabs", () => {
    it("opens a second search on its own tab", async () => {
        const screen = await render(SearchPage, results("CS", "courses"));
        await expect.element(tab(/Courses/)).toHaveAttribute(...selected);

        await screen.rerender(results("Wilson", "instructors"));

        await expect.element(tab(/Instructors/)).toHaveAttribute(...selected);
    });

    it("drops the picked tab on a new search", async () => {
        const screen = await render(SearchPage, results("CS", "courses"));
        await tab(/Departments/).click();
        await expect.element(tab(/Departments/)).toHaveAttribute(...selected);

        await screen.rerender(results("MATH", "courses"));

        await expect.element(tab(/Courses/)).toHaveAttribute(...selected);

        await screen.rerender(results("CS", "courses"));

        await expect.element(tab(/Courses/)).toHaveAttribute(...selected);
    });

    it("keeps the picked tab on another page of results", async () => {
        const screen = await render(
            SearchPage,
            results("Wilson", "instructors"),
        );
        await tab(/Courses/).click();

        await screen.rerender(results("Wilson", "instructors", 2));

        await expect.element(tab(/Courses/)).toHaveAttribute(...selected);
    });
});
