/**
 * Cognito pre-signup trigger: reject any address that is not @virginia.edu.
 *
 * The signup route already checks this, but the trigger also covers sign-ups
 * that bypass the app (direct Cognito API calls, AdminCreateUser, external
 * identity providers). Throwing rejects the sign-up.
 */
import {
    parseUvaEmail,
    UVA_EMAIL_REQUIRED_MESSAGE,
} from "../lib/server/auth/email.js";

interface PreSignUpEvent {
    triggerSource: string;
    request: { userAttributes: Record<string, string | undefined> };
}

export async function handler<E extends PreSignUpEvent>(event: E): Promise<E> {
    if (!parseUvaEmail(event.request.userAttributes.email)) {
        throw new Error(UVA_EMAIL_REQUIRED_MESSAGE);
    }
    return event;
}
