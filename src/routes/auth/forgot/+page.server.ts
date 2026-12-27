import { fail, redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { forgotPassword, confirmForgotPassword } from "$lib/server/auth";
import { setPrivateNoStore } from "$lib/server/cache";
import { withReturnPath } from "$lib/utils/return-path";

export const load: PageServerLoad = async ({ setHeaders }) => {
    setPrivateNoStore(setHeaders);
    return {};
};

export const actions: Actions = {
    /**
     * Step 1: Request a password reset code.
     */
    request: async ({ request, setHeaders }) => {
        setPrivateNoStore(setHeaders);

        const formData = await request.formData();
        const email = (formData.get("email") as string)?.trim() ?? "";

        if (!email) {
            return fail(400, {
                error: "Email is required.",
                email,
                step: "request" as const,
            });
        }

        const result = await forgotPassword(email);

        if (!result.ok) {
            return fail(400, {
                error: result.message,
                email,
                step: "request" as const,
            });
        }

        // Move to step 2 (confirm)
        return { email, step: "confirm" as const };
    },

    /**
     * Step 2: Confirm new password with the code.
     */
    confirm: async ({ request, url, setHeaders }) => {
        setPrivateNoStore(setHeaders);

        const formData = await request.formData();
        const email = (formData.get("email") as string)?.trim() ?? "";
        const code = (formData.get("code") as string)?.trim() ?? "";
        const newPassword = (formData.get("newPassword") as string) ?? "";

        if (!email || !code || !newPassword) {
            return fail(400, {
                error: "All fields are required.",
                email,
                step: "confirm" as const,
            });
        }

        const result = await confirmForgotPassword(email, code, newPassword);

        if (!result.ok) {
            return fail(400, {
                error: result.message,
                email,
                step: "confirm" as const,
            });
        }

        redirect(303, withReturnPath("/auth/login", url));
    },
};
