import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import EmptyState from "./EmptyState.svelte";
import SearchX from "@lucide/svelte/icons/search-x";

describe("EmptyState", () => {
    it("renders title only", async () => {
        await render(EmptyState, {
            title: "No results found",
        });

        await expect
            .element(page.getByText("No results found"))
            .toBeInTheDocument();
    });

    it("renders title and description", async () => {
        await render(EmptyState, {
            title: "No reviews yet",
            description:
                "Be the first to leave a review for this course and help fellow students.",
        });

        await expect
            .element(page.getByText("No reviews yet"))
            .toBeInTheDocument();
        await expect
            .element(
                page.getByText(
                    "Be the first to leave a review for this course and help fellow students.",
                ),
            )
            .toBeInTheDocument();
    });

    it("does not render description when not provided", async () => {
        const screen = await render(EmptyState, {
            title: "No results found",
        });

        const descEl = screen.container.querySelector("p");
        expect(descEl).toBeNull();
    });

    it("renders icon when provided", async () => {
        const screen = await render(EmptyState, {
            title: "No courses found",
            icon: SearchX,
        });

        // Icon renders an SVG with aria-hidden
        const svg = screen.container.querySelector("svg");
        expect(svg).not.toBeNull();
    });

    it("does not render icon when not provided", async () => {
        const screen = await render(EmptyState, {
            title: "No results found",
        });

        const svg = screen.container.querySelector("svg");
        expect(svg).toBeNull();
    });

    it("renders action button when actionLabel and actionHref are provided", async () => {
        await render(EmptyState, {
            title: "No reviews written",
            description:
                "Share your experience to help other students make informed decisions.",
            actionLabel: "Write a Review",
            actionHref: "/reviews/new",
        });

        const link = page.getByRole("link", { name: "Write a Review" });
        await expect.element(link).toBeInTheDocument();
        await expect.element(link).toHaveAttribute("href", "/reviews/new");
    });

    it("does not render action button when only actionLabel is provided (no href)", async () => {
        const screen = await render(EmptyState, {
            title: "No results",
            actionLabel: "Write a Review",
        });

        const links = screen.container.querySelectorAll("a");
        const buttons = screen.container.querySelectorAll("button");
        expect(links.length).toBe(0);
        expect(buttons.length).toBe(0);
    });

    it("has role=status for accessibility", async () => {
        await render(EmptyState, {
            title: "Empty",
        });

        await expect.element(page.getByRole("status")).toBeInTheDocument();
    });

    it("renders full empty state with all props", async () => {
        const screen = await render(EmptyState, {
            title: "No search results",
            description:
                "We couldn't find anything matching your query. Try different keywords or browse by department.",
            icon: SearchX,
            actionLabel: "Browse Departments",
            actionHref: "/departments",
        });

        await expect
            .element(page.getByText("No search results"))
            .toBeInTheDocument();
        await expect
            .element(
                page.getByText(
                    "We couldn't find anything matching your query. Try different keywords or browse by department.",
                ),
            )
            .toBeInTheDocument();

        const svg = screen.container.querySelector("svg");
        expect(svg).not.toBeNull();

        const link = page.getByRole("link", {
            name: "Browse Departments",
        });
        await expect.element(link).toBeInTheDocument();
        await expect.element(link).toHaveAttribute("href", "/departments");
    });
});
