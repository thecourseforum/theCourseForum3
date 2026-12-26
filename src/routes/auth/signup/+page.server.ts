import { fail, redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { signUp } from "$lib/server/auth";
import { setPrivateNoStore } from "$lib/server/cache";
import {
    parseUvaEmail,
    UVA_EMAIL_REQUIRED_MESSAGE,
} from "$lib/server/auth/email";

export const load: PageServerLoad = async ({ setHeaders }) => {
    setPrivateNoStore(setHeaders);
    return {};
};

export const actions: Actions = {
    default: async ({ request, setHeaders }) => {
        setPrivateNoStore(setHeaders);

        const formData = await request.formData();
        const email = (formData.get("email") as string)?.trim() ?? "";
        const password = (formData.get("password") as string) ?? "";
        const firstName = (formData.get("firstName") as string)?.trim() ?? "";
        const lastName = (formData.get("lastName") as string)?.trim() ?? "";

        if (!email || !password) {
            return fail(400, {
                error: "Email and password are required.",
                email,
                firstName,
                lastName,
            });
        }

        if (!firstName || !lastName) {
            return fail(400, {
                error: "First and last name are required.",
                email,
                firstName,
                lastName,
            });
        }

        if (!parseUvaEmail(email)) {
            return fail(400, {
                error: UVA_EMAIL_REQUIRED_MESSAGE,
                email,
                firstName,
                lastName,
            });
        }

        const result = await signUp(email, password, {
            givenName: firstName,
            familyName: lastName,
        });

        if (!result.ok) {
            return fail(400, {
                error: result.message,
                email,
                firstName,
                lastName,
            });
        }

        // Redirect to verification page
        redirect(303, `/auth/verify?username=${encodeURIComponent(email)}`);
    },
};
