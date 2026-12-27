import { fail, redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { signUp } from "$lib/server/auth";
import { setPrivateNoStore } from "$lib/server/cache";
import { saveSignup } from "$lib/server/db/queries/users";
import {
    parseUvaEmail,
    UVA_EMAIL_REQUIRED_MESSAGE,
} from "$lib/server/auth/email";
import { withReturnPath } from "$lib/utils/return-path";

export const load: PageServerLoad = async ({ setHeaders }) => {
    setPrivateNoStore(setHeaders);
    return {};
};

export const actions: Actions = {
    default: async ({ request, url, setHeaders }) => {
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

        if (firstName.length > 150 || lastName.length > 150) {
            return fail(400, {
                error: "First and last name must be 150 characters or fewer.",
                email,
                firstName,
                lastName,
            });
        }

        const uva = parseUvaEmail(email);
        if (!uva) {
            return fail(400, {
                error: UVA_EMAIL_REQUIRED_MESSAGE,
                email,
                firstName,
                lastName,
            });
        }

        const result = await signUp(email, password);

        if (!result.ok) {
            return fail(400, {
                error: result.message,
                email,
                firstName,
                lastName,
            });
        }

        try {
            await saveSignup({ ...uva, firstName, lastName });
        } catch {
            console.error("Signup could not save the user's name");
        }

        // Redirect to verification page
        redirect(
            303,
            withReturnPath(
                `/auth/verify?username=${encodeURIComponent(email)}`,
                url,
            ),
        );
    },
};
