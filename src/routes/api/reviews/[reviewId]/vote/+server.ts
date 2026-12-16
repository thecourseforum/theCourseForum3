import { json, error } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import { z } from "zod";
import {
    setPrivateNoStore,
    purgeTags,
    tagsForReviewWrite,
} from "$lib/server/cache";
import { upsertVote, clearVote } from "$lib/server/db/queries/mutations";

const voteSchema = z.object({
    action: z.enum(["up", "down", "clear"]),
});

/**
 * POST /api/reviews/[reviewId]/vote — upvote, downvote, or clear vote on a review.
 * Requires authentication (locals.user).
 * Returns { sumVotes, userVote } after the operation.
 */
export const POST: RequestHandler = async ({
    request,
    params,
    locals,
    setHeaders,
}) => {
    setPrivateNoStore(setHeaders);

    if (!locals.user) {
        error(401, "Authentication required");
    }

    const reviewId = parseInt(params.reviewId, 10);
    if (isNaN(reviewId) || reviewId <= 0) {
        error(400, "Invalid review ID");
    }

    const body = await request.json().catch(() => null);
    if (!body) {
        error(400, "Invalid JSON body");
    }

    const parsed = voteSchema.safeParse(body);
    if (!parsed.success) {
        return json(
            { error: "Validation failed", details: parsed.error.flatten() },
            { status: 400 },
        );
    }

    const { action } = parsed.data;
    let result;

    if (action === "clear") {
        result = await clearVote(reviewId, locals.user.id);
    } else {
        const value = action === "up" ? 1 : -1;
        result = await upsertVote(reviewId, locals.user.id, value);
    }

    if (!result) {
        error(404, "Review not found");
    }

    // Purge affected cache tags
    await purgeTags(
        tagsForReviewWrite({
            courseId: result.courseId,
            instructorId: result.instructorId,
            subdeptMnemonic: result.subdeptMnemonic,
            deptId: result.deptId,
            userId:
                result.reviewUserId === null
                    ? null
                    : String(result.reviewUserId),
        }),
    );

    return json({
        sumVotes: result.sumVotes,
        userVote: result.userVote,
    });
};
