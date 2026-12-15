import { json, error } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import { z } from "zod";
import { setPrivateNoStore } from "$lib/server/cache";

const checkZeroHoursSchema = z.object({
    amountReading: z.number().min(0).max(20),
    amountWriting: z.number().min(0).max(20),
    amountGroup: z.number().min(0).max(20),
    amountHomework: z.number().min(0).max(20),
});

/**
 * POST /api/reviews/check-zero-hours — check if total workload hours sum to zero.
 * Requires authentication (locals.user).
 * Returns { zero: boolean }.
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

    const parsed = checkZeroHoursSchema.safeParse(body);
    if (!parsed.success) {
        return json(
            {
                error: "Validation failed",
                details: z.flattenError(parsed.error),
            },
            { status: 400 },
        );
    }

    const { amountReading, amountWriting, amountGroup, amountHomework } =
        parsed.data;
    const total = amountReading + amountWriting + amountGroup + amountHomework;

    return json({ zero: total === 0 });
};
