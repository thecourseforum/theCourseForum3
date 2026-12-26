import { describe, it, expect, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import RecencyToggle from "./RecencyToggle.svelte";

describe("RecencyToggle", () => {
    const defaultOptions: [
        { label: string; value: string },
        { label: string; value: string },
    ] = [
        { label: "Latest Semester", value: "latest" },
        { label: "Last 5 Years", value: "5yr" },
    ];

    it("renders both option labels", async () => {
        await render(RecencyToggle, {
            options: defaultOptions,
            selected: "latest",
            onSelect: () => {},
        });

        await expect
            .element(page.getByText("Latest Semester"))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Last 5 Years"))
            .toBeInTheDocument();
    });

    it("marks the selected option with aria-checked true", async () => {
        await render(RecencyToggle, {
            options: defaultOptions,
            selected: "latest",
            onSelect: () => {},
        });

        const selectedRadio = page.getByRole("radio", {
            name: "Latest Semester",
        });
        await expect
            .element(selectedRadio)
            .toHaveAttribute("aria-checked", "true");

        const unselectedRadio = page.getByRole("radio", {
            name: "Last 5 Years",
        });
        await expect
            .element(unselectedRadio)
            .toHaveAttribute("aria-checked", "false");
    });

    it("marks second option as selected when selected=5yr", async () => {
        await render(RecencyToggle, {
            options: defaultOptions,
            selected: "5yr",
            onSelect: () => {},
        });

        const firstRadio = page.getByRole("radio", {
            name: "Latest Semester",
        });
        await expect
            .element(firstRadio)
            .toHaveAttribute("aria-checked", "false");

        const secondRadio = page.getByRole("radio", {
            name: "Last 5 Years",
        });
        await expect
            .element(secondRadio)
            .toHaveAttribute("aria-checked", "true");
    });

    it("calls onSelect with the option value when clicked", async () => {
        const onSelect = vi.fn();
        await render(RecencyToggle, {
            options: defaultOptions,
            selected: "latest",
            onSelect,
        });

        const unselectedRadio = page.getByRole("radio", {
            name: "Last 5 Years",
        });
        await unselectedRadio.click();

        await expect.poll(() => onSelect.mock.calls.length > 0).toBe(true);
        expect(onSelect).toHaveBeenCalledWith("5yr");
    });

    it("has a radiogroup with aria-label Time range", async () => {
        await render(RecencyToggle, {
            options: defaultOptions,
            selected: "latest",
            onSelect: () => {},
        });

        await expect
            .element(page.getByRole("radiogroup", { name: "Time range" }))
            .toBeInTheDocument();
    });

    it("applies elevated styling to the selected option", async () => {
        const screen = await render(RecencyToggle, {
            options: defaultOptions,
            selected: "latest",
            onSelect: () => {},
        });

        const buttons = screen.container.querySelectorAll("button");
        expect(buttons.length).toBe(2);
        // First button is selected - should have elevated bg class
        expect(buttons[0]!.className).toContain("bg-bg-elevated");
        // Second button is not selected - should have muted text class
        expect(buttons[1]!.className).toContain("text-fg-muted");
    });
});
