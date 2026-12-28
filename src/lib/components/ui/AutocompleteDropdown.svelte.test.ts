import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import AutocompleteDropdown from "./AutocompleteDropdown.svelte";
import "../../../app.css";

describe("AutocompleteDropdown", () => {
    it("renders nothing when visible is false", async () => {
        const screen = await render(AutocompleteDropdown, {
            visible: false,
            items: [
                {
                    type: "course",
                    code: "CS 1110",
                    title: "Intro to Programming",
                    href: "/course/cs/1110",
                },
            ],
        });

        const listbox = screen.container.querySelector('[role="listbox"]');
        expect(listbox).toBeNull();
    });

    it("shows empty text when visible with no items", async () => {
        await render(AutocompleteDropdown, {
            visible: true,
            items: [],
            groups: [],
            emptyText: "No matches found. Try a different search.",
        });

        await expect
            .element(
                page.getByText("No matches found. Try a different search."),
            )
            .toBeInTheDocument();
    });

    it("renders grouped items with group labels", async () => {
        await render(AutocompleteDropdown, {
            visible: true,
            groups: [
                {
                    label: "Courses",
                    items: [
                        {
                            type: "course" as const,
                            code: "CS 1110",
                            title: "Intro to Programming",
                            href: "/course/cs/1110",
                        },
                        {
                            type: "course" as const,
                            code: "CS 2100",
                            title: "Data Structures & Algorithms",
                            href: "/course/cs/2100",
                        },
                    ],
                },
                {
                    label: "Instructors",
                    items: [
                        {
                            type: "instructor" as const,
                            title: "Mark Sherriff",
                            href: "/instructor/1",
                        },
                    ],
                },
            ],
        });

        await expect.element(page.getByText("Courses")).toBeInTheDocument();
        await expect.element(page.getByText("Instructors")).toBeInTheDocument();
        await expect.element(page.getByText("CS 1110")).toBeInTheDocument();
        await expect
            .element(page.getByText("Intro to Programming"))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Mark Sherriff"))
            .toBeInTheDocument();
    });

    it("keeps a long title on one line next to its code", async () => {
        const title = "A Very Long Course Title ".repeat(10).trim();
        const screen = await render(AutocompleteDropdown, {
            visible: true,
            items: [
                { type: "course", code: "CS 1110", title, href: "/CS/1110" },
                { type: "course", code: "CS 2100", title: "Short", href: "/" },
            ],
        });
        screen.container.style.cssText = "position: relative; width: 256px";

        const code = page.getByText("CS 1110").element();
        const text = page.getByText(title).element();
        const [long, short] = screen.container.querySelectorAll("a");

        expect(long.offsetHeight).toBe(short.offsetHeight);
        expect(text.scrollWidth).toBeGreaterThan(text.clientWidth);
        expect(getComputedStyle(text).textOverflow).toBe("ellipsis");
        expect(text.getBoundingClientRect().left).toBeGreaterThan(
            code.getBoundingClientRect().right,
        );
        expect(code.scrollWidth).toBeLessThanOrEqual(code.clientWidth);
    });

    it("auto-groups flat items by type", async () => {
        await render(AutocompleteDropdown, {
            visible: true,
            items: [
                {
                    type: "course",
                    code: "ECON 2010",
                    title: "Principles of Economics",
                    href: "/course/econ/2010",
                },
                {
                    type: "instructor",
                    title: "Aaron Bloomfield",
                    href: "/instructor/5",
                },
                {
                    type: "club",
                    title: "Chess Club",
                    href: "/clubs/chess",
                },
            ],
        });

        await expect.element(page.getByText("Courses")).toBeInTheDocument();
        await expect.element(page.getByText("Instructors")).toBeInTheDocument();
        await expect.element(page.getByText("Clubs")).toBeInTheDocument();
        await expect
            .element(page.getByText("Principles of Economics"))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Aaron Bloomfield"))
            .toBeInTheDocument();
        await expect.element(page.getByText("Chess Club")).toBeInTheDocument();
    });

    it("renders item links with correct href and data-action", async () => {
        const screen = await render(AutocompleteDropdown, {
            visible: true,
            action: "review",
            groups: [
                {
                    label: "Instructors",
                    items: [
                        {
                            type: "instructor" as const,
                            title: "Robbie Hott",
                            href: "/instructor/6",
                        },
                    ],
                },
            ],
        });

        const link = screen.container.querySelector(
            'a[href="/instructor/6"]',
        ) as HTMLAnchorElement;
        expect(link).not.toBeNull();
        expect(link!.getAttribute("data-action")).toBe("review");
    });

    it("does not render code span for items without code", async () => {
        const screen = await render(AutocompleteDropdown, {
            visible: true,
            groups: [
                {
                    label: "Clubs",
                    items: [
                        {
                            type: "club" as const,
                            title: "Debate Society",
                            href: "/clubs/debate",
                        },
                    ],
                },
            ],
        });

        // The item should have the title but no code element
        await expect
            .element(page.getByText("Debate Society"))
            .toBeInTheDocument();

        // There should be no element with the primary color code class inside the link
        const codeSpan = screen.container.querySelector(
            "a .text-xs.font-semibold",
        );
        expect(codeSpan).toBeNull();
    });

    it("has role listbox with aria-label", async () => {
        const screen = await render(AutocompleteDropdown, {
            visible: true,
            items: [],
            emptyText: "No results found.",
        });

        const listbox = screen.container.querySelector('[role="listbox"]');
        expect(listbox).not.toBeNull();
        expect(listbox!.getAttribute("aria-label")).toBe("Search suggestions");
    });

    it("marks and scrolls to the active item", async () => {
        const items = Array.from({ length: 40 }, (_, i) => ({
            type: "instructor" as const,
            title: `Instructor ${i}`,
            href: `/instructor/${i}`,
        }));
        const screen = await render(AutocompleteDropdown, {
            id: "list",
            visible: true,
            items,
        });
        const list = screen.container.querySelector("#list")!;
        expect(list.querySelector('[aria-selected="true"]')).toBeNull();

        await screen.rerender({ activeIndex: 39 });

        const active = list.querySelector('[aria-selected="true"]')!;
        expect(active.id).toBe("list-opt-39");
        expect(list.scrollTop).toBeGreaterThan(0);
    });
});
