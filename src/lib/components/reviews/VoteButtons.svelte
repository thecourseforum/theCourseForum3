<script lang="ts">
    import Icon from "$lib/components/ui/Icon.svelte";
    import ChevronDown from "@lucide/svelte/icons/chevron-down";
    import ChevronUp from "@lucide/svelte/icons/chevron-up";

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
        class="inline-flex items-center justify-center gap-1 h-8 rounded px-2 transition-colors duration-150 disabled:pointer-events-none
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2
            {isUpvoted
            ? 'text-[var(--success)] bg-green-500/10'
            : 'text-[var(--fg-muted)] hover:text-[var(--success)] hover:bg-[var(--bg-muted)]'}"
        aria-label="Upvote review"
        aria-pressed={isUpvoted}
        disabled={!onVote}
        onclick={handleUpvote}
    >
        <Icon icon={ChevronUp} size="sm" />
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
        class="inline-flex items-center justify-center h-8 w-8 rounded transition-colors duration-150 disabled:pointer-events-none
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2
            {isDownvoted
            ? 'text-[var(--danger)] bg-red-500/10'
            : 'text-[var(--fg-muted)] hover:text-[var(--danger)] hover:bg-[var(--bg-muted)]'}"
        aria-label="Downvote review"
        aria-pressed={isDownvoted}
        disabled={!onVote}
        onclick={handleDownvote}
    >
        <Icon icon={ChevronDown} size="sm" />
    </button>
</div>
