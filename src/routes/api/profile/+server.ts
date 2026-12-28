import { json, error } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import { z } from "zod";
import { and, eq, isNull } from "drizzle-orm";
import {
    setPrivateNoStore,
    purgeTags,
    userReviewsTag,
} from "$lib/server/cache";
import { db } from "$lib/server/db/index.js";
import { users } from "$lib/server/db/schema.js";

/**
 * POST /api/profile — update the authenticated user's profile.
 *
 * Accepts JSON body with optional firstName, lastName, graduationYear.
 * Requires authentication (locals.user). Always private, no-store.
 */

const updateProfileSchema = z.object({
    firstName: z
        .string()
        .min(1, "First name is required")
        .max(150, "First name too long")
        .optional(),
    lastName: z
        .string()
        .min(1, "Last name is required")
        .max(150, "Last name too long")
        .optional(),
    graduationYear: z
        .number()
        .int()
        .min(1900, "Invalid graduation year")
        .max(2100, "Invalid graduation year")
        .nullable()
        .optional(),
});

export const POST: RequestHandler = async ({ locals, request, setHeaders }) => {
    setPrivateNoStore(setHeaders);

    if (!locals.user) {
        error(401, "Authentication required");
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        error(400, "Invalid JSON body");
    }

    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
        return json(
            { ok: false, errors: parsed.error.flatten().fieldErrors },
            { status: 400 },
        );
    }

    const { firstName, lastName, graduationYear } = parsed.data;

    // Build update object from provided fields only
    const updates: Partial<{
        firstName: string;
        lastName: string;
        graduationYear: number | null;
    }> = {};

    if (firstName !== undefined) updates.firstName = firstName;
    if (lastName !== undefined) updates.lastName = lastName;
    if (graduationYear !== undefined) updates.graduationYear = graduationYear;

    if (Object.keys(updates).length === 0) {
        return json(
            { ok: false, errors: { _: ["No fields to update"] } },
            { status: 400 },
        );
    }

    await db
        .update(users)
        .set(updates)
        .where(and(eq(users.id, locals.user.id), isNull(users.deletedAt)));

    // Purge user reviews tag since profile info may appear alongside reviews
    await purgeTags([userReviewsTag(String(locals.user.id))]);

    return json({ ok: true });
};
