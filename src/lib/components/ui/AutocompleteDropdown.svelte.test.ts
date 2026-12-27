import { describe, it, expect, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { page, userEvent } from "vitest/browser";
import { goto } from "$app/navigation";
import AutocompleteDropdown from "./AutocompleteDropdown.svelte";

vi.mock("$app/navigation", () => ({ goto: vi.fn() }));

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
                    hint: "Tab to select",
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
        await expect
            .element(page.getByText("Tab to select"))
            .toBeInTheDocument();
        await expect.element(page.getByText("Instructors")).toBeInTheDocument();
        await expect.element(page.getByText("CS 1110")).toBeInTheDocument();
        await expect
            .element(page.getByText("Intro to Programming"))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Mark Sherriff"))
            .toBeInTheDocument();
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

    it("opens the highlighted item without a full page load on Enter", async () => {
        const screen = await render(AutocompleteDropdown, {
            visible: true,
            items: [
                {
                    type: "course",
                    code: "CS 1110",
                    title: "Intro to Programming",
                    href: "/CS/1110",
                },
            ],
        });

        screen.container
            .querySelector<HTMLAnchorElement>('a[href="/CS/1110"]')!
            .focus();
        await userEvent.keyboard("{ArrowDown}{Enter}");

        expect(goto).toHaveBeenCalledWith("/CS/1110");
        await expect
            .element(page.getByRole("option", { name: "CS 1110" }))
            .toHaveAttribute("aria-selected", "false");
    });
});
