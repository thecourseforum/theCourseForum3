import { fail, redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { confirmSignUp, resendConfirmationCode } from "$lib/server/auth";
import { setPrivateNoStore } from "$lib/server/cache";
import { withReturnPath } from "$lib/utils/return-path";

export const load: PageServerLoad = async ({ url, setHeaders }) => {
    setPrivateNoStore(setHeaders);
    const username = url.searchParams.get("username") ?? "";
    return { username };
};

export const actions: Actions = {
    confirm: async ({ request, url, setHeaders }) => {
        setPrivateNoStore(setHeaders);

        const formData = await request.formData();
        const username = (formData.get("username") as string)?.trim() ?? "";
        const code = (formData.get("code") as string)?.trim() ?? "";

        if (!username || !code) {
            return fail(400, {
                error: "Username and verification code are required.",
                username,
            });
        }

        const result = await confirmSignUp(username, code);

        if (!result.ok) {
            return fail(400, { error: result.message, username });
        }

        redirect(303, withReturnPath("/auth/login", url));
    },

    resend: async ({ request, setHeaders }) => {
        setPrivateNoStore(setHeaders);

        const formData = await request.formData();
        const username = (formData.get("username") as string)?.trim() ?? "";

        if (!username) {
            return fail(400, { error: "Username is required.", username });
        }

        const result = await resendConfirmationCode(username);

        if (!result.ok) {
            return fail(400, { error: result.message, username });
        }

        return {
            success: true,
            message: "Verification code resent.",
            username,
        };
    },
};
