import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import { goto } from "$app/navigation";
import { ANONYMOUS_ME, ME_CONTEXT, type MeContext } from "$lib/types/me";
import ReviewList from "./ReviewList.svelte";

vi.mock("$app/navigation", () => ({ goto: vi.fn() }));

const review = {
    id: "42",
    authorName: "Anonymous",
    semester: "Fall 2025",
    createdAt: "2025-12-01T00:00:00Z",
    text: "Great course.",
    sumVotes: 3,
};

const setVote = vi.fn();

async function renderList(
    votes: MeContext["me"]["votes"] = {},
    ready: () => Promise<void> = () => Promise.resolve(),
) {
    const context: MeContext = {
        me: { ...ANONYMOUS_ME, votes },
        refresh: vi.fn(),
        ready,
        clear: vi.fn(),
        setVote,
        setOwned: vi.fn(),
    };
    return render(ReviewList, {
        props: { reviews: [review] },
        context: new Map([[ME_CONTEXT, context]]),
    });
}

function respondWith(status: number, body: unknown = {}) {
    return vi
        .spyOn(window, "fetch")
        .mockResolvedValue(new Response(JSON.stringify(body), { status }));
}

const upvote = () => page.getByRole("button", { name: "Upvote review" });
const downvote = () => page.getByRole("button", { name: "Downvote review" });

describe("ReviewList voting", () => {
    beforeEach(() => vi.clearAllMocks());
    afterEach(() => vi.restoreAllMocks());

    it("saves a vote and shows the total returned by the server", async () => {
        const fetchMock = respondWith(200, { sumVotes: 9, userVote: -1 });
        await renderList();

        await downvote().click();

        await expect
            .element(page.getByLabelText("9 votes"))
            .toBeInTheDocument();
        expect(fetchMock).toHaveBeenCalledWith(
            "/api/reviews/42/vote",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({ action: "down" }),
            }),
        );
        expect(setVote).toHaveBeenCalledWith("42", -1);
    });

    it("keeps the saved total when a new sort order brings an older count", async () => {
        respondWith(200, { sumVotes: 4, userVote: 1 });
        const screen = await renderList();

        await upvote().click();
        await expect
            .element(page.getByLabelText("4 votes"))
            .toBeInTheDocument();

        await screen.rerender({
            reviews: [{ ...review, id: "43", sumVotes: 7 }, { ...review }],
        });

        await expect
            .element(upvote().nth(0).getByLabelText("7 votes"))
            .toBeInTheDocument();
        await expect
            .element(upvote().nth(1).getByLabelText("4 votes"))
            .toBeInTheDocument();

        await screen.rerender({ reviews: [{ ...review, sumVotes: 10 }] });

        await expect
            .element(page.getByLabelText("10 votes"))
            .toBeInTheDocument();
    });

    it("clears the vote when the active button is clicked again", async () => {
        const fetchMock = respondWith(200, { sumVotes: 2, userVote: 0 });
        await renderList({ "42": 1 });

        await upvote().click();

        await vi.waitFor(() => expect(setVote).toHaveBeenCalledWith("42", 0));
        expect(fetchMock).toHaveBeenCalledWith(
            "/api/reviews/42/vote",
            expect.objectContaining({
                body: JSON.stringify({ action: "clear" }),
            }),
        );
    });

    it("waits for existing votes to load before choosing the action", async () => {
        const fetchMock = respondWith(200, { sumVotes: 2, userVote: 0 });
        const votes: MeContext["me"]["votes"] = {};
        const loading = Promise.withResolvers<void>();
        await renderList(votes, () => loading.promise);

        await upvote().click();
        expect(fetchMock).not.toHaveBeenCalled();

        votes["42"] = 1;
        loading.resolve();

        await vi.waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                "/api/reviews/42/vote",
                expect.objectContaining({
                    body: JSON.stringify({ action: "clear" }),
                }),
            ),
        );
    });

    it("sends logged-out users to login and back to the reviews", async () => {
        respondWith(401);
        await renderList();

        await upvote().click();

        const returnTo = `${location.pathname}${location.search}#reviews`;
        await vi.waitFor(() =>
            expect(goto).toHaveBeenCalledWith(
                `/auth/login?redirectTo=${encodeURIComponent(returnTo)}`,
            ),
        );
        expect(setVote).not.toHaveBeenCalled();
    });

    it("shows an error and keeps the count when saving fails", async () => {
        respondWith(500);
        await renderList();

        await upvote().click();

        await expect.element(page.getByRole("alert")).toBeInTheDocument();
        await expect
            .element(page.getByLabelText("3 votes"))
            .toBeInTheDocument();
        expect(setVote).not.toHaveBeenCalled();
    });

    it("ignores clicks while a vote is being saved", async () => {
        const fetchMock = vi
            .spyOn(window, "fetch")
            .mockReturnValue(new Promise(() => {}));
        await renderList();

        await upvote().click();
        await downvote().click();

        expect(fetchMock).toHaveBeenCalledTimes(1);
    });
});
