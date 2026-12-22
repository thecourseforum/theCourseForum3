import type { RequestHandler } from "./$types";
import { error, json } from "@sveltejs/kit";
import {
    setPrivateNoStore,
    purgeTags,
    tagsForReviewWrite,
} from "$lib/server/cache";
import { updateReview } from "$lib/server/db/queries/mutations";
import { createReviewSchema } from "$lib/server/review-schema";

const editSchema = createReviewSchema
    .omit({ courseId: true, instructorId: true, hoursPerWeek: true })
    .required({ grade: true })
    .strict();
export const PATCH: RequestHandler = async ({
    locals,
    params,
    request,
    url,
    setHeaders,
}) => {
    setPrivateNoStore(setHeaders);
    if (!locals.user) error(401, "Authentication required");
    if (request.headers.get("origin") !== url.origin)
        error(403, "Invalid origin");
    const id = Number(params.reviewId);
    if (!Number.isInteger(id) || id <= 0 || id > 2147483647)
        error(404, "Review not found");
    const parsed = editSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) error(400, "Invalid review. Check your answers.");
    const context = await updateReview(id, locals.user.id, parsed.data);
    if (!context) error(404, "Review unavailable or semester invalid");
    await purgeTags(
        tagsForReviewWrite({ ...context, userId: String(locals.user.id) }),
    );
    return json({ id });
};
