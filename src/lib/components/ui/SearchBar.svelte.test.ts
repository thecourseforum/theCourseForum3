import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render } from "vitest-browser-svelte";
import { page, userEvent } from "vitest/browser";
import { goto } from "$app/navigation";
import SearchBar from "./SearchBar.svelte";

vi.mock("$app/navigation", () => ({ goto: vi.fn() }));

describe("SearchBar", () => {
    it("renders default variant with placeholder and search role", async () => {
        await render(SearchBar, {
            placeholder: "Search courses or instructors...",
            value: "",
            action: "/search",
            mode: "courses",
        });

        await expect
            .element(page.getByRole("search", { name: "Search courses" }))
            .toBeInTheDocument();
        await expect
            .element(
                page.getByRole("combobox", {
                    name: "Search courses or instructors...",
                }),
            )
            .toBeInTheDocument();
    });

    it("renders hero variant with submit button", async () => {
        const screen = await render(SearchBar, {
            variant: "hero",
            placeholder: "Search for courses, instructors, or clubs...",
            value: "CS",
            action: "/search",
            mode: "courses",
        });

        await expect
            .element(page.getByRole("button", { name: "Submit search" }))
            .toBeInTheDocument();

        // Hero variant has larger input
        const input = screen.container.querySelector('input[type="search"]');
        expect(input).not.toBeNull();
        expect(input!.className).toContain("h-14");
    });

    it.each(["default", "hero"] as const)(
        "%s variant shows the submit button once there is text",
        async (variant) => {
            const screen = await render(SearchBar, { variant });
            const submit = screen.container.querySelector<HTMLElement>(
                'button[type="submit"]',
            );

            await expect.element(submit).not.toBeVisible();
            await page.getByRole("combobox").fill("CS");
            await expect.element(submit).toBeVisible();
        },
    );

    it("sets hidden mode input to the mode prop value", async () => {
        const screen = await render(SearchBar, {
            placeholder: "Search...",
            value: "",
            mode: "clubs",
        });

        const hiddenInput = screen.container.querySelector(
            'input[name="mode"]',
        ) as HTMLInputElement | null;
        expect(hiddenInput).not.toBeNull();
        expect(hiddenInput!.value).toBe("clubs");
    });

    it("sets the form action attribute from the action prop", async () => {
        const screen = await render(SearchBar, {
            placeholder: "Search...",
            value: "",
            action: "/custom-search",
        });

        const form = screen.container.querySelector("form");
        expect(form).not.toBeNull();
        expect(form!.getAttribute("action")).toBe("/custom-search");
    });

    it("renders inline variant with compact input styling", async () => {
        const screen = await render(SearchBar, {
            variant: "default",
            placeholder: "Quick search...",
            value: "",
            inline: true,
        });

        const input = screen.container.querySelector('input[type="search"]');
        expect(input).not.toBeNull();
        expect(input!.className).toContain("h-9");
        expect(input!.className).toContain("pl-9");
    });

    it("renders autocomplete hidden inputs when props provided", async () => {
        const screen = await render(SearchBar, {
            placeholder: "Search...",
            value: "",
            autocompleteAction: "/api/autocomplete",
            autocompleteTarget: "#results",
        });

        const acActionInput = screen.container.querySelector(
            'input[name="autocomplete_action"]',
        ) as HTMLInputElement | null;
        expect(acActionInput).not.toBeNull();
        expect(acActionInput!.value).toBe("/api/autocomplete");

        const acTargetInput = screen.container.querySelector(
            'input[name="autocomplete_target"]',
        ) as HTMLInputElement | null;
        expect(acTargetInput).not.toBeNull();
        expect(acTargetInput!.value).toBe("#results");
    });
});

describe("SearchBar suggestions", () => {
    const course = (number: number) => ({
        mnemonic: "CS",
        number,
        title: `Course ${number}`,
        href: `/CS/${number}`,
    });
    const respond = (...numbers: number[]) =>
        new Response(JSON.stringify({ courses: numbers.map(course) }));
    const fetchMock = vi.fn<(url: string) => Promise<Response>>();
    const selected = () =>
        document.querySelector('[role="option"][aria-selected="true"]');

    beforeEach(() => {
        vi.mocked(goto).mockClear();
        fetchMock.mockReset();
        fetchMock.mockImplementation(async () => respond(1110, 2100));
        vi.stubGlobal("fetch", fetchMock);
    });

    afterEach(() => vi.unstubAllGlobals());

    async function setup() {
        const screen = await render(SearchBar, { placeholder: "Search..." });
        const submit = vi.fn((event: Event) => event.preventDefault());
        screen.container
            .querySelector("form")!
            .addEventListener("submit", submit);
        const input = page.getByRole("combobox");
        await userEvent.type(input, "cs");
        await expect.element(page.getByRole("listbox")).toBeInTheDocument();
        return { input, submit };
    }

    it("moves the highlight with the arrow keys and wraps", async () => {
        const { input } = await setup();
        const el = input.element();
        const listbox = page.getByRole("listbox").element();
        expect(el.getAttribute("aria-controls")).toBe(listbox.id);
        expect(el.hasAttribute("aria-activedescendant")).toBe(false);

        for (const [key, name] of [
            ["ArrowDown", "CS 1110"],
            ["ArrowDown", "CS 2100"],
            ["ArrowDown", "CS 1110"],
            ["ArrowUp", "CS 2100"],
        ]) {
            await userEvent.keyboard(`{${key}}`);
            await expect
                .element(page.getByRole("option", { name }))
                .toHaveAttribute("aria-selected", "true");
            expect(el.getAttribute("aria-activedescendant")).toBe(
                selected()!.id,
            );
            expect(document.activeElement).toBe(el);
        }
    });

    it("opens the highlighted item without a full page load on Enter", async () => {
        const { submit } = await setup();
        await userEvent.keyboard("{ArrowDown}{Enter}");

        expect(goto).toHaveBeenCalledWith("/CS/1110");
        expect(submit).not.toHaveBeenCalled();
        await expect.element(page.getByRole("listbox")).not.toBeInTheDocument();
    });

    it("submits the search on Enter with nothing highlighted", async () => {
        const { submit } = await setup();
        await userEvent.keyboard("{Enter}");

        expect(submit).toHaveBeenCalledOnce();
        expect(goto).not.toHaveBeenCalled();
    });

    it("closes on Escape, keeps the text and reopens unhighlighted", async () => {
        const { input } = await setup();
        await userEvent.keyboard("{ArrowDown}{Escape}");

        await expect.element(page.getByRole("listbox")).not.toBeInTheDocument();
        await expect.element(input).toHaveValue("cs");
        await expect.element(input).toHaveAttribute("aria-expanded", "false");
        await expect.element(input).toHaveFocus();

        await userEvent.keyboard("{ArrowDown}");
        await expect.element(page.getByRole("listbox")).toBeInTheDocument();
        expect(selected()).toBeNull();
    });

    it("clears the suggestions while new ones load", async () => {
        await setup();
        let resolve!: (response: Response) => void;
        fetchMock.mockImplementation(() => new Promise((r) => (resolve = r)));

        await userEvent.keyboard("{ArrowDown}");
        await expect.poll(selected).not.toBeNull();
        await userEvent.keyboard("3");
        await expect.element(page.getByRole("listbox")).not.toBeInTheDocument();

        await expect.poll(() => fetchMock.mock.calls.length).toBe(2);
        resolve(respond(3240));
        await expect
            .element(page.getByRole("option", { name: "CS 3240" }))
            .toHaveAttribute("aria-selected", "false");
        expect(selected()).toBeNull();
    });

    it("searches for the new text when Enter comes before its suggestions", async () => {
        const { input, submit } = await setup();
        fetchMock.mockImplementation(() => new Promise(() => {}));

        await userEvent.fill(input, "math");
        await userEvent.keyboard("{ArrowDown}{Enter}");

        expect(submit).toHaveBeenCalledOnce();
        expect(goto).not.toHaveBeenCalled();
        await expect.element(input).toHaveValue("math");
        await expect.poll(() => fetchMock.mock.calls.length).toBe(2);
    });

    it("keeps the text on Escape while suggestions load", async () => {
        const { input } = await setup();
        let resolve!: (response: Response) => void;
        fetchMock.mockImplementation(() => new Promise((r) => (resolve = r)));

        await userEvent.keyboard("3{Escape}");
        await expect.element(input).toHaveValue("cs3");
        await expect.element(input).toHaveFocus();

        await expect.poll(() => fetchMock.mock.calls.length).toBe(2);
        resolve(respond(3240));
        await new Promise((r) => setTimeout(r, 50));
        await expect.element(page.getByRole("listbox")).not.toBeInTheDocument();
    });

    it("ignores a slow response for an older query", async () => {
        await setup();
        let resolveOld!: (response: Response) => void;
        fetchMock.mockImplementationOnce(
            () => new Promise((r) => (resolveOld = r)),
        );
        fetchMock.mockImplementationOnce(async () => respond(3240));

        await userEvent.keyboard("3");
        await expect.poll(() => fetchMock.mock.calls.length).toBe(2);
        await userEvent.keyboard("2");
        await expect
            .element(page.getByRole("option", { name: "CS 3240" }))
            .toBeInTheDocument();
        await userEvent.keyboard("{ArrowDown}");

        resolveOld(respond(4000));
        await new Promise((r) => setTimeout(r, 50));
        await expect
            .element(page.getByRole("option", { name: "CS 3240" }))
            .toHaveAttribute("aria-selected", "true");
        expect(page.getByRole("option").elements()).toHaveLength(1);
    });

    it.each([
        ["an error response", async () => new Response("", { status: 500 })],
        ["a network error", () => Promise.reject(new Error("offline"))],
    ])("drops the old suggestions after %s", async (_name, reply) => {
        await setup();
        fetchMock.mockImplementation(reply);
        await userEvent.keyboard("3");

        await expect.element(page.getByRole("listbox")).not.toBeInTheDocument();
    });

    it("gives each search box its own list id", async () => {
        await render(SearchBar, { placeholder: "One" });
        await render(SearchBar, { placeholder: "Two" });
        const ids = page
            .getByRole("combobox")
            .elements()
            .map((el) => el.getAttribute("aria-controls"));
        expect(new Set(ids).size).toBe(2);
    });
});
