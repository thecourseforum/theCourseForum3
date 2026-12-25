<script lang="ts">
    import VoteButtons from "$lib/components/reviews/VoteButtons.svelte";
    import Icon from "$lib/components/ui/Icon.svelte";
    import { getRatingColorClass } from "$lib/utils/rating-colors";
    import type { RatingScale } from "$lib/utils/rating-colors";

    export interface ReviewData {
        id: string;
        authorName: string;
        semester: string;
        createdAt: string;
        editedAt?: string | null;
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
    }

    let {
        review,
        subjectLink,
        categoryLabels = { instructor: "Instructor", difficulty: "Difficulty" },
        returnUrl = "/profile/reviews",
        isOwned = false,
        userVote = 0,
        onVote,
        onDelete,
    }: {
        review: Omit<
            ReviewData,
            | "rating"
            | "amountReading"
            | "amountWriting"
            | "amountGroup"
            | "amountHomework"
        >;
        subjectLink?: { href: string; label: string };
        categoryLabels?: { instructor: string; difficulty: string };
        returnUrl?: string;
        isOwned?: boolean;
        userVote?: -1 | 0 | 1;
        onVote?: (id: string, action: "upvote" | "downvote") => void;
        onDelete?: (id: string) => void;
    } = $props();

    function handleVote(reviewId: string, action: "upvote" | "downvote") {
        onVote?.(reviewId, action);
    }

    function handleDelete() {
        onDelete?.(review.id);
    }

    /** Composite average: (instructor + enjoyability + recommendability) / 3 */
    let averageRating = $derived.by(() => {
        const i = review.instructor;
        const e = review.enjoyability;
        const r = review.recommendability;
        if (i != null && e != null && r != null) {
            return ((i + e + r) / 3).toFixed(2);
        }
        return null;
    });

    interface CategoryItem {
        label: string;
        value: number;
        scale: RatingScale;
    }

    /** Exactly the 5 categories tcf2 shows: Instructor, Enjoyability, Recommend, Difficulty, Hours/Week */
    let categories = $derived(
        (
            [
                review.instructor != null
                    ? {
                          label: categoryLabels.instructor,
                          value: review.instructor,
                          scale: "rating" as RatingScale,
                      }
                    : null,
                review.enjoyability != null
                    ? {
                          label: "Enjoyability",
                          value: review.enjoyability,
                          scale: "rating" as RatingScale,
                      }
                    : null,
                review.recommendability != null
                    ? {
                          label: "Recommend",
                          value: review.recommendability,
                          scale: "rating" as RatingScale,
                      }
                    : null,
                review.difficulty != null
                    ? {
                          label: categoryLabels.difficulty,
                          value: review.difficulty,
                          scale: "difficulty" as RatingScale,
                      }
                    : null,
                review.totalHours != null
                    ? {
                          label: "Hours/Week",
                          value: review.totalHours,
                          scale: "difficulty" as RatingScale,
                      }
                    : null,
            ] as (CategoryItem | null)[]
        ).filter((item): item is CategoryItem => item !== null),
    );

    /** Format createdAt date for display in footer */
    let formattedDate = $derived.by(() => {
        try {
            const d = new Date(review.createdAt);
            if (isNaN(d.getTime())) return review.createdAt;
            return d.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
            });
        } catch {
            return review.createdAt;
        }
    });
</script>

<article
    class="@container min-w-0 wrap-anywhere bg-[var(--bg-elevated)] border border-[var(--border)] rounded-2xl shadow-sm p-6 mb-4 flex flex-col gap-4"
    aria-label="Review by {review.authorName}"
>
    <!-- Header: semester, grade, average badge -->
    <header class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span class="font-medium text-[var(--fg)]">{review.authorName}</span>
        <span class="text-[var(--fg-muted)]">{review.semester}</span>
        {#if subjectLink}
            <a
                href={subjectLink.href}
                class="text-[var(--primary)] hover:underline font-medium"
            >
                {subjectLink.label}
            </a>
        {/if}
        {#if review.grade}
            <span class="text-[var(--fg-muted)]">Grade: {review.grade}</span>
        {/if}
        {#if averageRating}
            <div class="ml-auto flex items-center gap-1.5">
                <span class="font-semibold text-[var(--fg)]"
                    >{averageRating}</span
                >
                <span class="text-[var(--fg-muted)] text-xs">Average</span>
            </div>
        {/if}
    </header>

    <!-- Body text -->
    {#if review.text}
        <p class="text-sm text-[var(--fg)] leading-relaxed whitespace-pre-line">
            {review.text}
        </p>
    {/if}

    <!-- Category ratings: Instructor, Enjoyability, Recommend, Difficulty, Hours/Week -->
    {#if categories.length > 0}
        <div
            class="grid grid-cols-1 @min-[17rem]:grid-cols-2 @min-[26rem]:grid-cols-3 @min-[44rem]:grid-cols-5 gap-x-4 gap-y-2"
        >
            {#each categories as cat, i (i)}
                <div class="flex items-baseline gap-2">
                    <span
                        class="text-[var(--fg-muted)] text-xs uppercase tracking-wide"
                        >{cat.label}</span
                    >
                    <span
                        class="text-sm font-semibold {getRatingColorClass(
                            cat.value,
                            cat.scale,
                        )}"
                    >
                        {cat.value?.toFixed(1)}
                    </span>
                </div>
            {/each}
        </div>
    {/if}

    <!-- Footer: votes + date + owned actions -->
    <footer
        class="flex flex-wrap gap-2 items-center justify-between pt-4 border-t border-[var(--border)]"
    >
        <VoteButtons
            reviewId={review.id}
            sumVotes={review.sumVotes}
            {userVote}
            onVote={handleVote}
        />

        <div class="flex flex-wrap justify-end items-center gap-3">
            {#if isOwned}
                <a
                    class="text-sm font-medium hover:underline"
                    aria-label="Edit review"
                    href={`/reviews/${review.id}/edit?from=${encodeURIComponent(returnUrl)}`}
                    >Edit</a
                >
            {/if}
            {#if isOwned && onDelete}
                <button
                    type="button"
                    class="inline-flex items-center gap-1.5 text-sm text-[var(--danger)] hover:bg-red-500/10 rounded px-2 py-1 transition-colors duration-150
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
                    aria-label="Delete review"
                    onclick={handleDelete}
                >
                    <Icon name="Trash2" size="sm" ariaHidden={true} />
                    <span>Delete</span>
                </button>
            {/if}
            <time
                class="text-[var(--fg-subtle)] text-xs"
                datetime={review.createdAt}
            >
                {formattedDate}{review.editedAt ? " (edited)" : ""}
            </time>
        </div>
    </footer>
</article>
