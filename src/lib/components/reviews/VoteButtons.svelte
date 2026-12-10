<script lang="ts">
    import Icon from "$lib/components/ui/Icon.svelte";

    let {
        reviewId,
        sumVotes = 0,
        userVote = 0,
        onVote,
    }: {
        reviewId: string;
        sumVotes?: number;
        userVote?: -1 | 0 | 1;
        onVote?: (reviewId: string, action: "upvote" | "downvote") => void;
    } = $props();

    let isUpvoted = $derived(userVote === 1);
    let isDownvoted = $derived(userVote === -1);

    function handleUpvote() {
        onVote?.(reviewId, "upvote");
    }

    function handleDownvote() {
        onVote?.(reviewId, "downvote");
    }
</script>

<div
    class="inline-flex items-center gap-1"
    role="group"
    aria-label="Vote on review"
>
    <button
        type="button"
        class="inline-flex h-8 items-center justify-center gap-1 rounded px-2 transition-colors duration-150
            focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:outline-none
            {isUpvoted
            ? 'bg-green-500/10 text-[var(--success)]'
            : 'text-[var(--fg-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--success)]'}"
        aria-label="Upvote review"
        aria-pressed={isUpvoted}
        onclick={handleUpvote}
    >
        <Icon name="ChevronUp" size="sm" ariaHidden={true} />
        <span
            class="text-sm font-medium select-none
                {sumVotes > 0
                ? 'text-[var(--success)]'
                : sumVotes < 0
                  ? 'text-[var(--danger)]'
                  : 'text-[var(--fg-muted)]'}"
            aria-label="{sumVotes} {sumVotes === 1 ? 'vote' : 'votes'}"
        >
            {sumVotes}
        </span>
    </button>

    <button
        type="button"
        class="inline-flex h-8 w-8 items-center justify-center rounded transition-colors duration-150
            focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:outline-none
            {isDownvoted
            ? 'bg-red-500/10 text-[var(--danger)]'
            : 'text-[var(--fg-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--danger)]'}"
        aria-label="Downvote review"
        aria-pressed={isDownvoted}
        onclick={handleDownvote}
    >
        <Icon name="ChevronDown" size="sm" ariaHidden={true} />
    </button>
</div>
