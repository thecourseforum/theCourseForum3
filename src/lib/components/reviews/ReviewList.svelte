<script lang="ts">
    import { getContext } from "svelte";
    import { goto } from "$app/navigation";
    import ReviewCard, { type ReviewData } from "./ReviewCard.svelte";
    import { ME_CONTEXT, type MeContext } from "$lib/types/me";

    let { reviews, loadedAt }: { reviews: ReviewData[]; loadedAt: number } =
        $props();

    const { me, ready, setVote } = getContext<MeContext>(ME_CONTEXT);

    let savedTotals = $state<
        Record<string, { total: number; savedAt: number }>
    >({});
    let unsaved = $state<Record<string, { total: number; vote: -1 | 0 | 1 }>>(
        {},
    );
    let failed = $state<Record<string, boolean>>({});
    const latestVotes: Record<string, -1 | 0 | 1> = {};
    const saving: Record<string, boolean> = {};
    const waiting: Record<string, { clicked: -1 | 1; changed: boolean }> = {};

    function savedTotal(id: string, loaded: number) {
        const saved = savedTotals[id];
        return saved && loadedAt <= saved.savedAt ? saved.total : loaded;
    }

    async function handleVote(id: string, direction: "upvote" | "downvote") {
        const click = direction === "upvote" ? 1 : -1;
        const earlier = waiting[id];
        waiting[id] = {
            clicked: click,
            changed:
                !!earlier && (earlier.changed || earlier.clicked !== click),
        };
        if (earlier) return;

        failed[id] = false;
        await ready();

        const { clicked, changed } = waiting[id];
        delete waiting[id];
        const current = unsaved[id]?.vote ?? me.votes[id] ?? 0;
        const vote = current === clicked && !changed ? 0 : clicked;
        latestVotes[id] = vote;

        if (me.isAuthenticated) {
            const loaded = reviews.find((r) => r.id === id)?.sumVotes ?? 0;
            const total = unsaved[id]?.total ?? savedTotal(id, loaded);
            unsaved[id] = { total: total - current + vote, vote };
        }

        if (saving[id]) return;
        saving[id] = true;

        try {
            let sent: -1 | 0 | 1;
            do {
                sent = latestVotes[id];
                try {
                    if (!(await saveVote(id, sent))) return;
                } catch {
                    failed[id] = latestVotes[id] === sent;
                }
            } while (latestVotes[id] !== sent);
        } finally {
            delete unsaved[id];
            saving[id] = false;
        }
    }

    async function saveVote(id: string, vote: -1 | 0 | 1) {
        const action = vote === 0 ? "clear" : vote === 1 ? "up" : "down";

        const response = await fetch(`/api/reviews/${id}/vote`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action }),
        });

        if (response.status === 401) {
            const returnTo = `${location.pathname}${location.search}#reviews`;
            await goto(
                `/auth/login?redirectTo=${encodeURIComponent(returnTo)}`,
            );
            return false;
        }
        if (!response.ok) throw new Error(`Vote failed: ${response.status}`);

        const result = (await response.json()) as {
            sumVotes: number;
            userVote: -1 | 0 | 1;
            savedAt: number;
        };
        savedTotals[id] = { total: result.sumVotes, savedAt: result.savedAt };
        setVote(id, result.userVote);
        return true;
    }
</script>

<div class="flex flex-col gap-4">
    {#each reviews as review (review.id)}
        <div>
            <ReviewCard
                review={{
                    ...review,
                    sumVotes:
                        unsaved[review.id]?.total ??
                        savedTotal(review.id, review.sumVotes),
                }}
                userVote={unsaved[review.id]?.vote ?? me.votes[review.id] ?? 0}
                isOwned={me.ownedReviewIds.has(review.id)}
                onVote={handleVote}
            />
            {#if failed[review.id]}
                <p role="alert" class="mt-2 text-sm text-danger">
                    Your vote couldn't be saved. Please try again.
                </p>
            {/if}
        </div>
    {/each}
</div>
