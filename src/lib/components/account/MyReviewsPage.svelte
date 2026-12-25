<script lang="ts">
    import type { MePersonalization } from "$lib/types/me";
    import { ANONYMOUS_ME } from "$lib/types/me";
    import ReviewStatCard from "$lib/components/account/ReviewStatCard.svelte";
    import ReviewCard from "$lib/components/reviews/ReviewCard.svelte";
    import type { ReviewData } from "$lib/components/reviews/ReviewCard.svelte";
    import Button from "$lib/components/ui/Button.svelte";
    import Modal from "$lib/components/ui/Modal.svelte";
    import Pagination from "$lib/components/ui/Pagination.svelte";

    export interface UserReview extends ReviewData {
        subjectHref: string;
        subjectLabel: string;
    }

    export interface PaginatedList<T> {
        items: T[];
        currentPage: number;
        totalPages: number;
    }

    let {
        mode: _mode,
        totalReviewsWritten = 0,
        totalReviewUpvotes = 0,
        averageReviewRating = null,
        reviews = { items: [], currentPage: 1, totalPages: 1 },
        me = ANONYMOUS_ME,
        onPageChange,
        onVote,
        onDelete,
    }: {
        totalReviewsWritten?: number;
        totalReviewUpvotes?: number;
        averageReviewRating?: number | null;
        reviews?: PaginatedList<UserReview>;
        mode?: "courses" | "clubs";
        me?: MePersonalization;
        onPageChange?: (page: number) => void;
        onVote?: (id: string, action: "upvote" | "downvote") => void;
        onDelete?: (id: string) => void;
    } = $props();

    let formattedAverage = $derived(
        averageReviewRating != null ? averageReviewRating.toFixed(1) : "—",
    );

    let isAuthenticated = $derived(me.isAuthenticated);
    let reviewToDelete = $state<UserReview | null>(null);
    let isDeleting = $state(false);

    function handlePageChange(page: number) {
        onPageChange?.(page);
    }

    function handleDeleteClose() {
        if (!isDeleting) reviewToDelete = null;
    }

    function handleDeleteConfirm() {
        if (!reviewToDelete || isDeleting) return;
        isDeleting = true;
        onDelete?.(reviewToDelete.id);
    }

    function handlePageShow(e: PageTransitionEvent) {
        if (!e.persisted) return;
        isDeleting = false;
        reviewToDelete = null;
    }
</script>

<svelte:window onpageshow={handlePageShow} />

<section class="mx-auto max-w-4xl px-4 py-8" aria-label="My Reviews">
    {#if !isAuthenticated}
        <div class="text-center py-16">
            <h1 class="text-2xl font-semibold text-[var(--fg)]">My Reviews</h1>
            <p class="mt-2 text-sm text-[var(--fg-muted)]">
                Sign in to view your reviews.
            </p>
        </div>
    {:else}
        <div class="flex items-center justify-between mb-6">
            <h1 class="text-2xl font-semibold text-[var(--fg)]">My Reviews</h1>
            <a
                href="/reviews/new"
                class="inline-flex items-center gap-2 rounded-md bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 dark:hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
            >
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    class="h-4 w-4"
                    aria-hidden="true"
                >
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                New Review
            </a>
        </div>

        <!-- Stats row -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <ReviewStatCard label="Total Reviews" value={totalReviewsWritten} />
            <ReviewStatCard
                label="Upvotes Received"
                value={totalReviewUpvotes}
            />
            <ReviewStatCard label="Average Rating" value={formattedAverage} />
        </div>

        <!-- Reviews list -->
        {#if reviews.items.length === 0}
            <div
                class="text-center py-12 bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl"
            >
                <svg
                    class="mx-auto h-12 w-12 text-[var(--fg-subtle)]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    aria-hidden="true"
                >
                    <path
                        d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
                    ></path>
                </svg>
                <p class="mt-4 text-lg font-medium text-[var(--fg)]">
                    No reviews yet
                </p>
                <p class="mt-1 text-sm text-[var(--fg-muted)]">
                    Write your first review to help other students.
                </p>
                <a
                    href="/reviews/new"
                    class="mt-4 inline-flex items-center gap-2 rounded-md bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 dark:hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
                >
                    Write a Review
                </a>
            </div>
        {:else}
            <div class="flex flex-col gap-4">
                {#each reviews.items as review (review.id)}
                    <ReviewCard
                        {review}
                        subjectLink={{
                            href: review.subjectHref,
                            label: review.subjectLabel,
                        }}
                        isOwned={me.ownedReviewIds.has(review.id)}
                        userVote={me.votes[review.id] ?? 0}
                        {onVote}
                        onDelete={() => (reviewToDelete = review)}
                    />
                {/each}
            </div>

            <!-- Pagination -->
            {#if reviews.totalPages > 1}
                <div class="mt-8 flex justify-center">
                    <Pagination
                        currentPage={reviews.currentPage}
                        totalPages={reviews.totalPages}
                        baseHref="?tab=reviews"
                        ariaLabel="Reviews pagination"
                        onPageChange={handlePageChange}
                    />
                </div>
            {/if}
        {/if}
    {/if}
</section>

<Modal
    open={reviewToDelete !== null}
    id="delete-review"
    title="Delete Review"
    size="sm"
    onclose={handleDeleteClose}
>
    <p class="text-sm text-[var(--fg-muted)]">
        Are you sure you want to delete your review of {reviewToDelete?.subjectLabel}?
        You won't be able to restore it.
    </p>
    {#snippet footer()}
        <div class="flex justify-end gap-3">
            <Button
                variant="secondary"
                disabled={isDeleting}
                onclick={handleDeleteClose}
            >
                Cancel
            </Button>
            <Button
                variant="danger"
                loading={isDeleting}
                onclick={handleDeleteConfirm}
            >
                Delete
            </Button>
        </div>
    {/snippet}
</Modal>
