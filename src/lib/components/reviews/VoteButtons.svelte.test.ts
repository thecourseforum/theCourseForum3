import { afterEach, describe, it, expect, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import VoteButtons from "./VoteButtons.svelte";

function luminance(color: string) {
    const context = document.createElement("canvas").getContext("2d")!;
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((byte) => {
        const channel = byte / 255;
        return channel <= 0.04045
            ? channel / 12.92
            : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(element: Element) {
    const { color, backgroundColor } = getComputedStyle(element);
    const [dark, light] = [luminance(color), luminance(backgroundColor)].sort(
        (a, b) => a - b,
    );
    return (light + 0.05) / (dark + 0.05);
}

describe("VoteButtons", () => {
    afterEach(() => {
        document.documentElement.removeAttribute("data-theme");
    });

    it.each([
        ["light", 1, "Upvote review"],
        ["light", -1, "Downvote review"],
        ["dark", 1, "Upvote review"],
        ["dark", -1, "Downvote review"],
    ] as const)(
        "is easy to read in %s mode when the vote is %i",
        async (theme, userVote, name) => {
            document.documentElement.setAttribute("data-theme", theme);
            await render(VoteButtons, { reviewId: "r", userVote });

            const button = page.getByRole("button", { name, exact: true });
            expect(contrast(button.element())).toBeGreaterThanOrEqual(4.5);
        },
    );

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
        expect(upBtn!.classList).toContain("bg-blue-600");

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
        expect(downBtn!.classList).toContain("bg-blue-600");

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
