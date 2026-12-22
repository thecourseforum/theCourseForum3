/**
 * UVA email rules.
 *
 * The site is for UVA students only, and a user's computing ID (the local part
 * of their @virginia.edu address) is the key that ties a Cognito identity to a
 * `users` row. Accepting any other domain would let `abc1de@gmail.com` claim
 * the row of the UVA user `abc1de`, so every entry point (signup, the Cognito
 * pre-signup trigger, and the session sync) must go through this check.
 */

export const UVA_EMAIL_DOMAIN = "virginia.edu";

const COMPUTING_ID_PATTERN = /^[a-z]{2,3}[0-9][a-z]{1,3}$/;

export interface UvaEmail {
    /** The trimmed, lowercased address. */
    email: string;
    /** The local part, which is the user's computing ID. */
    computingId: string;
}

/**
 * Parse an address as a UVA email. Returns null unless the domain is exactly
 * virginia.edu (no subdomains or lookalike suffixes) and the local part is a
 * valid computing ID.
 */
export function parseUvaEmail(raw: unknown): UvaEmail | null {
    if (typeof raw !== "string") return null;

    const email = raw.trim().toLowerCase();
    const parts = email.split("@");
    if (parts.length !== 2) return null;

    const [computingId, domain] = parts;
    if (domain !== UVA_EMAIL_DOMAIN) return null;
    if (!COMPUTING_ID_PATTERN.test(computingId)) return null;

    return { email, computingId };
}

export const UVA_EMAIL_REQUIRED_MESSAGE =
    "Sign up with your @virginia.edu email address.";
