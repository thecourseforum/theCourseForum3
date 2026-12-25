import { error, redirect, fail } from "@sveltejs/kit";
import { eq } from "drizzle-orm";
import { z } from "zod";
import type { PageServerLoad, Actions } from "./$types";
import {
    purgeTags,
    setPrivateNoStore,
    tagsForReviewWrite,
} from "$lib/server/cache";
import { clearSession, deleteLogin } from "$lib/server/auth";
import { db } from "$lib/server/db";
import { deleteUser } from "$lib/server/db/queries/users";
import { users } from "$lib/server/db/schema";

// =============================================================================
// Validation
// =============================================================================

const PURGE_BATCH_SIZE = 100;

const profileSchema = z.object({
    firstName: z
        .string()
        .min(1, "First name is required")
        .max(150, "First name must be 150 characters or fewer"),
    lastName: z
        .string()
        .min(1, "Last name is required")
        .max(150, "Last name must be 150 characters or fewer"),
    graduationYear: z.string().refine(
        (val) => {
            if (val === "") return true; // optional
            const num = Number(val);
            return Number.isInteger(num) && num >= 1900 && num <= 2100;
        },
        { message: "Graduation year must be a valid year (1900-2100)" },
    ),
});

// =============================================================================
// Load
// =============================================================================

export const load: PageServerLoad = async ({ locals, setHeaders }) => {
    if (!locals.user) {
        redirect(302, "/auth/login?redirectTo=/profile");
    }

    setPrivateNoStore(setHeaders);

    return {
        user: {
            firstName: locals.user.firstName,
            lastName: locals.user.lastName,
            graduationYear:
                locals.user.graduationYear != null
                    ? String(locals.user.graduationYear)
                    : "",
        },
        me: {
            isAuthenticated: true,
            user: {
                id: locals.user.id,
                firstName: locals.user.firstName,
                lastName: locals.user.lastName,
                email: locals.user.email,
                graduationYear:
                    locals.user.graduationYear != null
                        ? String(locals.user.graduationYear)
                        : undefined,
            },
            votes: {},
            ownedReviewIds: new Set<string>(),
        },
    };
};

// =============================================================================
// Actions
// =============================================================================

export const actions: Actions = {
    /**
     * Save profile changes (firstName, lastName, graduationYear).
     */
    save: async ({ request, locals, setHeaders }) => {
        if (!locals.user) {
            redirect(302, "/auth/login?redirectTo=/profile");
        }

        setPrivateNoStore(setHeaders);

        const formData = await request.formData();
        const raw = {
            firstName: (formData.get("firstName") as string) ?? "",
            lastName: (formData.get("lastName") as string) ?? "",
            graduationYear: (formData.get("graduationYear") as string) ?? "",
        };

        const result = profileSchema.safeParse(raw);
        if (!result.success) {
            const fieldErrors: Record<string, string> = {};
            for (const issue of result.error.issues) {
                const field = issue.path[0] as string;
                if (!fieldErrors[field]) {
                    fieldErrors[field] = issue.message;
                }
            }
            return fail(400, {
                user: raw,
                formErrors: fieldErrors,
            });
        }

        const { firstName, lastName, graduationYear } = result.data;
        const changes = {
            firstName,
            lastName,
            graduationYear:
                graduationYear === "" ? null : Number(graduationYear),
        };

        await db.update(users).set(changes).where(eq(users.id, locals.user.id));

        locals.user = { ...locals.user, ...changes };

        return {
            user: {
                firstName,
                lastName,
                graduationYear,
            },
            formErrors: {} as Record<string, string>,
        };
    },

    /**
     * Delete the user's profile and sign out.
     */
    delete: async ({ cookies, locals, setHeaders }) => {
        if (!locals.user) {
            redirect(302, "/auth/login?redirectTo=/profile");
        }

        setPrivateNoStore(setHeaders);

        const accessToken = cookies.get("tcf_access_token");
        const affectedReviews = await deleteUser(locals.user.id, async () => {
            const result = accessToken
                ? await deleteLogin(accessToken)
                : undefined;
            if (result?.ok || result?.code === "USER_NOT_FOUND") return;

            console.error(
                "[profile] Cognito login not deleted:",
                result?.code ?? "no access token",
            );
            error(
                502,
                "We couldn't delete your account, so nothing was removed. Please try again.",
            );
        });
        const tags = [...new Set(affectedReviews.flatMap(tagsForReviewWrite))];
        for (let i = 0; i < tags.length; i += PURGE_BATCH_SIZE) {
            await purgeTags(tags.slice(i, i + PURGE_BATCH_SIZE));
        }

        clearSession(cookies);
        redirect(303, "/");
    },
};
