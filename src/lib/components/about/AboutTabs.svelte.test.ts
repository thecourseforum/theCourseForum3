import { describe, it, expect, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import AboutTabs from "./AboutTabs.svelte";

describe("AboutTabs", () => {
    it("renders all four tab buttons", async () => {
        await render(AboutTabs, {
            activeTab: "history",
            onTabChange: () => {},
        });

        await expect.element(page.getByText("History")).toBeInTheDocument();
        await expect.element(page.getByText("Team")).toBeInTheDocument();
        await expect
            .element(page.getByText("Contributors"))
            .toBeInTheDocument();
        await expect.element(page.getByText("Sponsors")).toBeInTheDocument();
    });

    it("shows an icon in every tab", async () => {
        const screen = await render(AboutTabs, {
            activeTab: "history",
            onTabChange: () => {},
        });

        const tabs = [...screen.container.querySelectorAll('[role="tab"]')];
        expect(tabs).toHaveLength(4);
        for (const tab of tabs) {
            expect(tab.querySelector("svg")).not.toBeNull();
        }
    });

    it("marks the active tab with aria-selected true", async () => {
        const screen = await render(AboutTabs, {
            activeTab: "team",
            onTabChange: () => {},
        });

        const teamTab = screen.container.querySelector("#tab-team");
        expect(teamTab).not.toBeNull();
        expect(teamTab!.getAttribute("aria-selected")).toBe("true");

        const historyTab = screen.container.querySelector("#tab-history");
        expect(historyTab!.getAttribute("aria-selected")).toBe("false");
    });

    it("sets aria-controls to the corresponding panel id", async () => {
        const screen = await render(AboutTabs, {
            activeTab: "contributors",
            onTabChange: () => {},
        });

        const contributorsTab =
            screen.container.querySelector("#tab-contributors");
        expect(contributorsTab).not.toBeNull();
        expect(contributorsTab!.getAttribute("aria-controls")).toBe(
            "panel-contributors",
        );
    });

    it("calls onTabChange with tab id when a tab is clicked", async () => {
        const onTabChange = vi.fn();
        await render(AboutTabs, {
            activeTab: "history",
            onTabChange,
        });

        await page.getByText("Sponsors").click();
        expect(onTabChange).toHaveBeenCalledWith("sponsors");
    });

    it("applies active styling to the selected tab", async () => {
        const screen = await render(AboutTabs, {
            activeTab: "sponsors",
            onTabChange: () => {},
        });

        const sponsorsTab = screen.container.querySelector("#tab-sponsors");
        expect(sponsorsTab).not.toBeNull();
        expect(sponsorsTab!.className).toContain("bg-[var(--bg-elevated)]");
        expect(sponsorsTab!.className).toContain("shadow-sm");

        const historyTab = screen.container.querySelector("#tab-history");
        expect(historyTab!.className).toContain("text-[var(--fg-muted)]");
        expect(historyTab!.className).not.toContain("bg-[var(--bg-elevated)]");
    });

    it("has tablist role on the container", async () => {
        await render(AboutTabs, {
            activeTab: "history",
            onTabChange: () => {},
        });

        await expect
            .element(page.getByRole("tablist", { name: "About page sections" }))
            .toBeInTheDocument();
    });
});
