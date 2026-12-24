import { redirect, fail } from "@sveltejs/kit";
import type { PageServerLoad, Actions } from "./$types";
import {
    purgeTags,
    setPrivateNoStore,
    tagsForReviewWrite,
} from "$lib/server/cache";
import { getReviewsByUser } from "$lib/server/db/queries";
import { softDeleteReview } from "$lib/server/db/queries/mutations";

/**
 * /profile/reviews — My Reviews (PRIVATE page).
 *
 * Requires authentication. Loads the user's own reviews with pagination
 * and summary stats. Never cached (private, no-store).
 */
export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
    if (!locals.user) {
        redirect(302, "/auth/login");
    }

    setPrivateNoStore(setHeaders);

    const page = Math.max(
        1,
        parseInt(url.searchParams.get("page") ?? "1", 10) || 1,
    );

    const result = await getReviewsByUser(locals.user.id, { page });

    return {
        reviews: {
            items: result.items,
            currentPage: result.page,
            totalPages: result.totalPages,
        },
        totalReviewsWritten: result.summaryStats.totalReviews,
        totalReviewUpvotes: result.summaryStats.totalUpvotes,
        averageReviewRating: result.summaryStats.averageRating,
    };
};

export const actions: Actions = {
    /**
     * Delete a review by ID. Verifies the review belongs to the current user.
     */
    delete: async ({ request, locals, setHeaders }) => {
        if (!locals.user) {
            redirect(302, "/auth/login");
        }

        setPrivateNoStore(setHeaders);

        const formData = await request.formData();
        const reviewId = parseInt(
            (formData.get("reviewId") as string) ?? "0",
            10,
        );

        if (!reviewId || !Number.isFinite(reviewId)) {
            return fail(400, { error: "Invalid review ID" });
        }

        const context = await softDeleteReview(reviewId, locals.user.id);
        if (context) {
            await purgeTags(
                tagsForReviewWrite({
                    ...context,
                    userId: String(locals.user.id),
                }),
            );
        }

        // Redirect back to the reviews page
        redirect(303, "/profile/reviews#reviews");
    },
};
