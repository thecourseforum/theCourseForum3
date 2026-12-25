<script lang="ts">
    import { getContext } from "svelte";
    import { goto } from "$app/navigation";
    import ReviewCard, { type ReviewData } from "./ReviewCard.svelte";
    import { ME_CONTEXT, type MeContext } from "$lib/types/me";

    let { reviews }: { reviews: ReviewData[] } = $props();

    const { me, ready, setVote } = getContext<MeContext>(ME_CONTEXT);

    let savedTotals = $state<
        Record<string, { total: number; outdated: number[] }>
    >({});
    let pending = $state<Record<string, boolean>>({});
    let failed = $state<Record<string, boolean>>({});

    function voteTotal(id: string, loadedTotal: number) {
        const saved = savedTotals[id];
        return saved?.outdated.includes(loadedTotal)
            ? saved.total
            : loadedTotal;
    }

    async function handleVote(id: string, direction: "upvote" | "downvote") {
        if (pending[id]) return;

        const loadedTotal = reviews.find((r) => r.id === id)?.sumVotes ?? 0;
        const previousTotal = voteTotal(id, loadedTotal);

        pending[id] = true;
        failed[id] = false;

        try {
            await ready();
            const vote = direction === "upvote" ? 1 : -1;
            const action =
                me.votes[id] === vote ? "clear" : vote === 1 ? "up" : "down";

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
                return;
            }
            if (!response.ok)
                throw new Error(`Vote failed: ${response.status}`);

            const result = (await response.json()) as {
                sumVotes: number;
                userVote: -1 | 0 | 1;
            };
            savedTotals[id] = {
                total: result.sumVotes,
                outdated: [
                    ...(savedTotals[id]?.outdated ?? []),
                    loadedTotal,
                    previousTotal,
                ],
            };
            setVote(id, result.userVote);
        } catch {
            failed[id] = true;
        } finally {
            pending[id] = false;
        }
    }
</script>

<div class="flex flex-col gap-4">
    {#each reviews as review (review.id)}
        <div>
            <ReviewCard
                review={{
                    ...review,
                    sumVotes: voteTotal(review.id, review.sumVotes),
                }}
                userVote={me.votes[review.id] ?? 0}
                isOwned={me.ownedReviewIds.has(review.id)}
                onVote={handleVote}
            />
            {#if failed[review.id]}
                <p role="alert" class="mt-2 text-sm text-[var(--danger)]">
                    Your vote couldn't be saved. Please try again.
                </p>
            {/if}
        </div>
    {/each}
</div>
