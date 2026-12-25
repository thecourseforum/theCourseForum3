import { describe, it, expect, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import VoteButtons from "./VoteButtons.svelte";

describe("VoteButtons", () => {
    it("renders vote count and both buttons in neutral state", async () => {
        await render(VoteButtons, {
            reviewId: "r1",
            sumVotes: 3,
            userVote: 0,
        });

        await expect
            .element(page.getByRole("button", { name: "Upvote review" }))
            .toBeInTheDocument();
        await expect
            .element(page.getByRole("button", { name: "Downvote review" }))
            .toBeInTheDocument();
        await expect.element(page.getByText("3")).toBeInTheDocument();
    });

    it("shows upvote button as pressed when userVote is 1", async () => {
        const screen = await render(VoteButtons, {
            reviewId: "r2",
            sumVotes: 5,
            userVote: 1,
        });

        const upBtn = screen.container.querySelector(
            'button[aria-label="Upvote review"]',
        );
        expect(upBtn).not.toBeNull();
        expect(upBtn!.getAttribute("aria-pressed")).toBe("true");
        expect(upBtn!.className).toContain("bg-[var(--primary)]");

        const downBtn = screen.container.querySelector(
            'button[aria-label="Downvote review"]',
        );
        expect(downBtn!.getAttribute("aria-pressed")).toBe("false");
    });

    it("shows downvote button as pressed when userVote is -1", async () => {
        const screen = await render(VoteButtons, {
            reviewId: "r3",
            sumVotes: -2,
            userVote: -1,
        });

        const downBtn = screen.container.querySelector(
            'button[aria-label="Downvote review"]',
        );
        expect(downBtn).not.toBeNull();
        expect(downBtn!.getAttribute("aria-pressed")).toBe("true");
        expect(downBtn!.className).toContain("bg-[var(--primary)]");

        const upBtn = screen.container.querySelector(
            'button[aria-label="Upvote review"]',
        );
        expect(upBtn!.getAttribute("aria-pressed")).toBe("false");
    });

    it.each([10, 0, -3])("doesn't color a total of %i", async (sumVotes) => {
        const screen = await render(VoteButtons, { reviewId: "r", sumVotes });

        const total = screen.container.querySelector("span[aria-label]");
        expect(total!.textContent?.trim()).toBe(String(sumVotes));
        expect(total!.className).not.toMatch(/success|danger/);
    });

    it("calls onVote with reviewId and 'upvote' when upvote clicked", async () => {
        const onVote = vi.fn();
        await render(VoteButtons, {
            reviewId: "r-click",
            sumVotes: 0,
            userVote: 0,
            onVote,
        });

        await page.getByRole("button", { name: "Upvote review" }).click();
        expect(onVote).toHaveBeenCalledWith("r-click", "upvote");
    });

    it("calls onVote with reviewId and 'downvote' when downvote clicked", async () => {
        const onVote = vi.fn();
        await render(VoteButtons, {
            reviewId: "r-click2",
            sumVotes: 0,
            userVote: 0,
            onVote,
        });

        await page.getByRole("button", { name: "Downvote review" }).click();
        expect(onVote).toHaveBeenCalledWith("r-click2", "downvote");
    });

    it("disables both buttons when there is no vote handler", async () => {
        await render(VoteButtons, { reviewId: "r-static", sumVotes: 4 });

        await expect
            .element(page.getByRole("button", { name: "Upvote review" }))
            .toBeDisabled();
        await expect
            .element(page.getByRole("button", { name: "Downvote review" }))
            .toBeDisabled();
    });

    it("uses singular 'vote' label when sumVotes is 1", async () => {
        const screen = await render(VoteButtons, {
            reviewId: "r-singular",
            sumVotes: 1,
            userVote: 0,
        });

        const voteSpan = screen.container.querySelector(
            'span[aria-label="1 vote"]',
        );
        expect(voteSpan).not.toBeNull();
    });
});
