import { fail, redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import {
    finishAccountDeletion,
    signIn,
    setSession,
    syncUserFromClaims,
    verifyIdToken,
} from "$lib/server/auth";
import { setPrivateNoStore } from "$lib/server/cache";
import { findUserByCognitoSub } from "$lib/server/db/queries/users";
import {
    parseUvaEmail,
    UVA_EMAIL_REQUIRED_MESSAGE,
} from "$lib/server/auth/email";
import { returnPath, withReturnPath } from "$lib/utils/return-path";

export const load: PageServerLoad = async ({ setHeaders }) => {
    setPrivateNoStore(setHeaders);
    return {};
};

export const actions: Actions = {
    default: async ({ request, cookies, url, setHeaders }) => {
        setPrivateNoStore(setHeaders);

        const formData = await request.formData();
        const email = (formData.get("email") as string)?.trim() ?? "";
        const password = (formData.get("password") as string) ?? "";

        if (!email || !password) {
            return fail(400, {
                error: "Email and password are required.",
                email,
            });
        }

        if (!parseUvaEmail(email)) {
            return fail(400, { error: UVA_EMAIL_REQUIRED_MESSAGE, email });
        }

        const result = await signIn(email, password);

        if (!result.ok) {
            if (result.code === "USER_NOT_CONFIRMED") {
                redirect(
                    303,
                    withReturnPath(
                        `/auth/verify?username=${encodeURIComponent(email)}`,
                        url,
                    ),
                );
            }
            return fail(401, { error: result.message, email });
        }

        if ("challenge" in result) {
            // Challenge flow (MFA, new password) — not implemented in v1
            return fail(400, {
                error: "Additional verification required. Please contact support.",
                email,
            });
        }

        const claims = await verifyIdToken(result.tokens.idToken);
        const user = claims && (await syncUserFromClaims(claims));
        if (!user) {
            const account = claims && (await findUserByCognitoSub(claims.sub));
            if (
                account?.deletedAt &&
                (await finishAccountDeletion(
                    account.id,
                    result.tokens.accessToken,
                ))
            ) {
                return fail(403, {
                    error: "This account was deleted. You can sign up again to make a new one.",
                    email,
                });
            }
            return fail(502, {
                error: "We couldn't sign you in. Please try again.",
                email,
            });
        }
        setSession(cookies, result.tokens);

        redirect(303, returnPath(url));
    },
};
