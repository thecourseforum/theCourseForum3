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

const LOADED_AT = 1000;
const SAVED_AT = 2000;

const setVote = vi.fn();

async function renderList(
    votes: MeContext["me"]["votes"] = {},
    ready: () => Promise<void> = () => Promise.resolve(),
    isAuthenticated = true,
) {
    const context: MeContext = {
        me: { ...ANONYMOUS_ME, isAuthenticated, votes },
        refresh: vi.fn(),
        ready,
        clear: vi.fn(),
        setVote,
        setOwned: vi.fn(),
    };
    return render(ReviewList, {
        props: { reviews: [review], loadedAt: LOADED_AT },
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
        const fetchMock = respondWith(200, {
            sumVotes: 9,
            userVote: -1,
            savedAt: SAVED_AT,
        });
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

    it("keeps the saved total when a new sort order was loaded before the vote", async () => {
        respondWith(200, { sumVotes: 4, userVote: 1, savedAt: SAVED_AT });
        const screen = await renderList();

        await upvote().click();
        await expect
            .element(page.getByLabelText("4 votes"))
            .toBeInTheDocument();

        await screen.rerender({
            reviews: [
                { ...review, id: "43", sumVotes: 7 },
                { ...review, sumVotes: 2 },
            ],
            loadedAt: SAVED_AT - 1,
        });

        await expect
            .element(upvote().nth(0).getByLabelText("7 votes"))
            .toBeInTheDocument();
        await expect
            .element(upvote().nth(1).getByLabelText("4 votes"))
            .toBeInTheDocument();
    });

    it("shows a newer count even when it matches the one before the vote", async () => {
        respondWith(200, { sumVotes: 4, userVote: 1, savedAt: SAVED_AT });
        const screen = await renderList();

        await upvote().click();
        await expect
            .element(page.getByLabelText("4 votes"))
            .toBeInTheDocument();

        await screen.rerender({
            reviews: [{ ...review }],
            loadedAt: SAVED_AT + 1,
        });

        await expect
            .element(page.getByLabelText("3 votes"))
            .toBeInTheDocument();
    });

    it("keeps the vote when returning to a sort order loaded before it", async () => {
        respondWith(200, { sumVotes: 4, userVote: 1, savedAt: SAVED_AT });
        const votes: MeContext["me"]["votes"] = {};
        setVote.mockImplementationOnce((id: string) => {
            votes[id] = 1;
        });
        const screen = await renderList(votes);

        await upvote().click();
        await expect
            .element(page.getByLabelText("4 votes"))
            .toBeInTheDocument();

        await screen.rerender({
            reviews: [
                { ...review, id: "43", sumVotes: 7 },
                { ...review, sumVotes: 5 },
            ],
            loadedAt: SAVED_AT + 1,
        });
        await expect
            .element(upvote().nth(1).getByLabelText("5 votes"))
            .toBeInTheDocument();

        await screen.rerender({ reviews: [review], loadedAt: LOADED_AT });
        await expect
            .element(upvote().getByLabelText("4 votes"))
            .toBeInTheDocument();
        await expect.element(upvote()).toHaveAttribute("aria-pressed", "true");
    });

    it("clears the vote when the active button is clicked again", async () => {
        const fetchMock = respondWith(200, {
            sumVotes: 2,
            userVote: 0,
            savedAt: SAVED_AT,
        });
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
        const fetchMock = respondWith(200, {
            sumVotes: 2,
            userVote: 0,
            savedAt: SAVED_AT,
        });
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
        await renderList({}, undefined, false);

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

    it("shows the vote before the server answers, then its total", async () => {
        const response = Promise.withResolvers<Response>();
        vi.spyOn(window, "fetch").mockReturnValue(response.promise);
        await renderList();

        await upvote().click();
        await expect
            .element(page.getByLabelText("4 votes"))
            .toBeInTheDocument();
        await expect.element(upvote()).toHaveAttribute("aria-pressed", "true");

        response.resolve(
            new Response(
                JSON.stringify({ sumVotes: 6, userVote: 1, savedAt: SAVED_AT }),
            ),
        );
        await expect
            .element(page.getByLabelText("6 votes"))
            .toBeInTheDocument();
    });

    it("counts switching an upvote to a downvote as two", async () => {
        vi.spyOn(window, "fetch").mockReturnValue(new Promise(() => {}));
        await renderList({ "42": 1 });

        await downvote().click();

        await expect.element(page.getByLabelText("1 vote")).toBeInTheDocument();
    });

    it("sends only the last of several quick clicks once the first is saved", async () => {
        const first = Promise.withResolvers<Response>();
        const fetchMock = vi
            .spyOn(window, "fetch")
            .mockReturnValueOnce(first.promise)
            .mockResolvedValueOnce(
                new Response(
                    JSON.stringify({
                        sumVotes: 2,
                        userVote: -1,
                        savedAt: SAVED_AT,
                    }),
                ),
            );
        await renderList();

        await upvote().click();
        await upvote().click();
        await downvote().click();
        await expect
            .element(page.getByLabelText("2 votes"))
            .toBeInTheDocument();
        expect(fetchMock).toHaveBeenCalledTimes(1);

        first.resolve(
            new Response(
                JSON.stringify({ sumVotes: 4, userVote: 1, savedAt: SAVED_AT }),
            ),
        );

        await vi.waitFor(() => expect(setVote).toHaveBeenCalledWith("42", -1));
        expect(
            fetchMock.mock.calls.map(([, init]) =>
                JSON.parse(String(init?.body)),
            ),
        ).toEqual([{ action: "up" }, { action: "down" }]);
        await expect
            .element(page.getByLabelText("2 votes"))
            .toBeInTheDocument();
    });

    it("still sends the last click when an earlier one fails", async () => {
        const first = Promise.withResolvers<Response>();
        const fetchMock = vi
            .spyOn(window, "fetch")
            .mockReturnValueOnce(first.promise)
            .mockResolvedValueOnce(
                new Response(
                    JSON.stringify({
                        sumVotes: 2,
                        userVote: -1,
                        savedAt: SAVED_AT,
                    }),
                ),
            );
        await renderList();

        await upvote().click();
        await downvote().click();
        first.resolve(new Response("{}", { status: 500 }));

        await vi.waitFor(() => expect(setVote).toHaveBeenCalledWith("42", -1));
        expect(fetchMock).toHaveBeenCalledTimes(2);
        await expect.element(page.getByRole("alert")).not.toBeInTheDocument();
    });

    it("counts repeat clicks as one while the account loads", async () => {
        const fetchMock = respondWith(200, {
            sumVotes: 4,
            userVote: 1,
            savedAt: SAVED_AT,
        });
        const loading = Promise.withResolvers<void>();
        await renderList({}, () => loading.promise);

        await upvote().click();
        await upvote().click();
        loading.resolve();

        await vi.waitFor(() => expect(setVote).toHaveBeenCalledWith("42", 1));
        expect(fetchMock).toHaveBeenCalledOnce();
    });

    it("saves the last button clicked while the account loads", async () => {
        const fetchMock = respondWith(200, {
            sumVotes: 2,
            userVote: -1,
            savedAt: SAVED_AT,
        });
        const loading = Promise.withResolvers<void>();
        await renderList({}, () => loading.promise);

        await upvote().click();
        await downvote().click();
        loading.resolve();

        await vi.waitFor(() => expect(setVote).toHaveBeenCalledWith("42", -1));
        expect(fetchMock).toHaveBeenCalledOnce();
        expect(fetchMock).toHaveBeenCalledWith(
            "/api/reviews/42/vote",
            expect.objectContaining({
                body: JSON.stringify({ action: "down" }),
            }),
        );
        await expect
            .element(page.getByLabelText("2 votes"))
            .toBeInTheDocument();
    });

    it("keeps an existing vote when it is the last one clicked while the account loads", async () => {
        const fetchMock = respondWith(200, {
            sumVotes: 3,
            userVote: 1,
            savedAt: SAVED_AT,
        });
        const votes: MeContext["me"]["votes"] = {};
        const loading = Promise.withResolvers<void>();
        await renderList(votes, () => loading.promise);

        await downvote().click();
        await upvote().click();
        votes["42"] = 1;
        loading.resolve();

        await vi.waitFor(() => expect(setVote).toHaveBeenCalledWith("42", 1));
        expect(fetchMock).toHaveBeenCalledWith(
            "/api/reviews/42/vote",
            expect.objectContaining({ body: JSON.stringify({ action: "up" }) }),
        );
    });

    it("shows the final total when newer reviews load between two votes", async () => {
        const first = Promise.withResolvers<Response>();
        vi.spyOn(window, "fetch")
            .mockReturnValueOnce(first.promise)
            .mockResolvedValueOnce(
                new Response(
                    JSON.stringify({
                        sumVotes: 5,
                        userVote: -1,
                        savedAt: SAVED_AT + 1,
                    }),
                ),
            );
        const screen = await renderList();

        await upvote().click();
        await screen.rerender({
            reviews: [{ ...review, sumVotes: 6 }],
            loadedAt: SAVED_AT - 1,
        });
        await downvote().click();
        first.resolve(
            new Response(
                JSON.stringify({ sumVotes: 7, userVote: 1, savedAt: SAVED_AT }),
            ),
        );

        await vi.waitFor(() => expect(setVote).toHaveBeenCalledWith("42", -1));
        await expect
            .element(page.getByLabelText("5 votes"))
            .toBeInTheDocument();
    });

    it("keeps the final total when the review leaves the list while saving", async () => {
        const first = Promise.withResolvers<Response>();
        vi.spyOn(window, "fetch")
            .mockReturnValueOnce(first.promise)
            .mockResolvedValueOnce(
                new Response(
                    JSON.stringify({
                        sumVotes: 2,
                        userVote: -1,
                        savedAt: SAVED_AT,
                    }),
                ),
            );
        const screen = await renderList();

        await upvote().click();
        await downvote().click();
        await screen.rerender({ reviews: [], loadedAt: LOADED_AT });
        first.resolve(
            new Response(
                JSON.stringify({ sumVotes: 4, userVote: 1, savedAt: SAVED_AT }),
            ),
        );
        await vi.waitFor(() => expect(setVote).toHaveBeenCalledWith("42", -1));

        await screen.rerender({
            reviews: [{ ...review, sumVotes: 4 }],
            loadedAt: LOADED_AT,
        });
        await expect
            .element(page.getByLabelText("2 votes"))
            .toBeInTheDocument();

        await screen.rerender({
            reviews: [{ ...review, sumVotes: 0 }],
            loadedAt: SAVED_AT + 1,
        });
        await expect
            .element(page.getByLabelText("0 votes"))
            .toBeInTheDocument();
    });

    it("doesn't change the count for logged-out users", async () => {
        const fetchMock = vi
            .spyOn(window, "fetch")
            .mockReturnValue(new Promise(() => {}));
        await renderList({}, undefined, false);

        await upvote().click();

        await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledOnce());
        await expect
            .element(page.getByLabelText("3 votes"))
            .toBeInTheDocument();
    });
});
