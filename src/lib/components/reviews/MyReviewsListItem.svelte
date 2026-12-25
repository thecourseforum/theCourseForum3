<script lang="ts">
    import type { MePersonalization } from "$lib/types/me";
    import { ANONYMOUS_ME } from "$lib/types/me";
    import ReviewCard from "./ReviewCard.svelte";
    import type { ReviewData } from "./ReviewCard.svelte";
    import Icon from "$lib/components/ui/Icon.svelte";
    import TriangleExclamationPoint from "@lucide/svelte/icons/triangle-exclamation-point";

    export interface UserReviewData {
        id: string;
        authorName: string;
        semester: string;
        createdAt: string;
        text?: string | null;
        instructor?: number | null;
        difficulty?: number | null;
        rating?: number | null;
        enjoyability?: number | null;
        recommendability?: number | null;
        amountReading?: number | null;
        amountWriting?: number | null;
        amountGroup?: number | null;
        amountHomework?: number | null;
        totalHours?: number | null;
        grade?: string | null;
        sumVotes: number;
        isClub?: boolean;
    }

    let {
        review,
        subject,
        deleteUrl,
        csrfToken,
        returnUrl,
        me = ANONYMOUS_ME,
    }: {
        review: UserReviewData;
        subject: { href: string; label: string };
        deleteUrl: string;
        csrfToken: string;
        returnUrl: string;
        me?: MePersonalization;
    } = $props();

    let isOwned = $derived(me.ownedReviewIds.has(review.id));
    let userVote = $derived((me.votes[review.id] ?? 0) as -1 | 0 | 1);
    let confirmingDelete = $state(false);

    function handleDeleteClick() {
        confirmingDelete = true;
    }

    function handleCancelDelete() {
        confirmingDelete = false;
    }

    // Map UserReviewData to ReviewData for the composed ReviewCard
    let reviewData: ReviewData = $derived({
        id: review.id,
        authorName: review.authorName,
        semester: review.semester,
        createdAt: review.createdAt,
        text: review.text,
        instructor: review.instructor,
        difficulty: review.difficulty,
        rating: review.rating,
        enjoyability: review.enjoyability,
        recommendability: review.recommendability,
        amountReading: review.amountReading,
        amountWriting: review.amountWriting,
        amountGroup: review.amountGroup,
        amountHomework: review.amountHomework,
        totalHours: review.totalHours,
        grade: review.grade,
        sumVotes: review.sumVotes,
    });

    let categoryLabels = $derived(
        review.isClub
            ? { instructor: "Leadership", difficulty: "Time Commitment" }
            : { instructor: "Instructor", difficulty: "Difficulty" },
    );
</script>

<div class="relative">
    <ReviewCard
        review={reviewData}
        subjectLink={subject}
        {categoryLabels}
        {isOwned}
        {userVote}
        onDelete={handleDeleteClick}
    />

    <!-- Delete confirmation overlay -->
    {#if confirmingDelete}
        <div
            class="absolute inset-0 bg-[var(--bg-elevated)]/95 backdrop-blur-sm rounded-2xl flex items-center justify-center p-5"
            role="alertdialog"
            aria-label="Confirm review deletion"
        >
            <div class="flex flex-col items-center gap-4 text-center">
                <div
                    class="h-10 w-10 rounded-full bg-red-500/10 flex items-center justify-center"
                >
                    <Icon
                        icon={TriangleExclamationPoint}
                        size="md"
                        class="text-[var(--danger)]"
                    />
                </div>
                <p class="text-sm text-[var(--fg)] font-medium">
                    Delete this review? This cannot be undone.
                </p>
                <div class="flex items-center gap-3">
                    <button
                        type="button"
                        class="h-9 px-4 text-sm font-medium rounded border border-[var(--border)] text-[var(--fg)] bg-transparent hover:bg-[var(--bg-hover)] transition-colors duration-150
                            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
                        onclick={handleCancelDelete}
                    >
                        Cancel
                    </button>
                    <form method="POST" action={deleteUrl}>
                        <input
                            type="hidden"
                            name="csrf_token"
                            value={csrfToken}
                        />
                        <input
                            type="hidden"
                            name="return_url"
                            value={returnUrl}
                        />
                        <button
                            type="submit"
                            class="h-9 px-4 text-sm font-medium rounded bg-red-600 text-white hover:bg-red-500 transition-colors duration-150
                                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
                        >
                            Delete
                        </button>
                    </form>
                </div>
            </div>
        </div>
    {/if}
</div>
