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

    const activeClass =
        "border-[var(--primary)] bg-[var(--primary)] text-white";
    const inactiveClass =
        "border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--primary)] hover:text-[var(--primary)] dark:hover:border-blue-400 dark:hover:text-blue-400";

    function handleUpvote() {
        onVote?.(reviewId, "upvote");
    }

    function handleDownvote() {
        onVote?.(reviewId, "downvote");
    }
</script>

<div
    class="inline-flex items-center gap-2"
    role="group"
    aria-label="Vote on review"
>
    <button
        type="button"
        class="inline-flex items-center justify-center gap-1 h-9 rounded-[var(--radius-lg)] border px-3 transition-colors duration-150 disabled:pointer-events-none
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2
            {isUpvoted ? activeClass : inactiveClass}"
        aria-label="Upvote review"
        aria-pressed={isUpvoted}
        disabled={!onVote}
        onclick={handleUpvote}
    >
        <Icon name="ChevronUp" size="sm" ariaHidden={true} />
        <span
            class="text-sm select-none"
            aria-label="{sumVotes} {sumVotes === 1 ? 'vote' : 'votes'}"
        >
            {sumVotes}
        </span>
    </button>

    <button
        type="button"
        class="inline-flex items-center justify-center h-9 rounded-[var(--radius-lg)] border px-3 transition-colors duration-150 disabled:pointer-events-none
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2
            {isDownvoted ? activeClass : inactiveClass}"
        aria-label="Downvote review"
        aria-pressed={isDownvoted}
        disabled={!onVote}
        onclick={handleDownvote}
    >
        <Icon name="ChevronDown" size="sm" ariaHidden={true} />
    </button>
</div>
