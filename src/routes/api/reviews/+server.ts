import { json, error } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import { z } from "zod";
import {
    setPrivateNoStore,
    purgeTags,
    tagsForReviewWrite,
} from "$lib/server/cache";
import {
    createReview,
    checkDuplicateReview,
} from "$lib/server/db/queries/mutations";

const createReviewSchema = z.object({
    text: z.string().min(200).max(5000),
    instructorRating: z.number().int().min(1).max(5),
    difficulty: z.number().int().min(1).max(5),
    recommendability: z.number().int().min(1).max(5),
    enjoyability: z.number().int().min(1).max(5),
    hoursPerWeek: z.number().int().min(0).max(80),
    amountReading: z.number().int().min(0).max(20),
    amountWriting: z.number().int().min(0).max(20),
    amountGroup: z.number().int().min(0).max(20),
    amountHomework: z.number().int().min(0).max(20),
    courseId: z.number().int().positive(),
    instructorId: z.number().int().positive(),
    semesterId: z.number().int().positive(),
});

/**
 * POST /api/reviews — create a new review.
 * Requires authentication (locals.user).
 * Enforces one review per user per course-instructor; returns 409 on duplicate.
 * On success: purges cache tags and returns the created review as JSON.
 */
export const POST: RequestHandler = async ({ request, locals, setHeaders }) => {
    setPrivateNoStore(setHeaders);

    if (!locals.user) {
        error(401, "Authentication required");
    }

    const body = await request.json().catch(() => null);
    if (!body) {
        error(400, "Invalid JSON body");
    }

    const parsed = createReviewSchema.safeParse(body);
    if (!parsed.success) {
        return json(
            {
                error: "Validation failed",
                details: z.flattenError(parsed.error),
            },
            { status: 400 },
        );
    }

    const data = parsed.data;

    // Enforce one review per user per course-instructor
    const isDuplicate = await checkDuplicateReview(
        locals.user.id,
        data.courseId,
        data.instructorId,
    );
    if (isDuplicate) {
        return json(
            { error: "You have already reviewed this course-instructor pair" },
            { status: 409 },
        );
    }

    const created = await createReview({
        ...data,
        userId: locals.user.id,
    });

    // Purge affected cache tags
    await purgeTags(
        tagsForReviewWrite({
            courseId: created.courseId,
            instructorId: created.instructorId,
            subdeptMnemonic: created.subdeptMnemonic,
            deptId: created.deptId,
            userId: String(locals.user.id),
        }),
    );

    return json({ id: created.id }, { status: 201 });
};
