/**
 * Cookie session helpers for SvelteKit hooks/endpoints.
 *
 * Session model:
 * - `tcf_id_token` (httpOnly, secure, sameSite=lax) — the Cognito ID token (JWT).
 * - `tcf_access_token` (httpOnly, secure, sameSite=lax) — the Cognito access token.
 * - `tcf_refresh_token` (httpOnly, secure, sameSite=lax) — the Cognito refresh token.
 * - `logged_in` (NOT httpOnly, sameSite=lax) — a hint cookie ("1") for client JS
 *   to know whether to call /api/me (donut-hole pattern). Readable by client.
 *
 * On each request, hooks call getSessionUser():
 *   1. Read id_token cookie → verify → extract claims.
 *   2. If expired but refresh_token present → refresh tokens → re-set cookies.
 *   3. Look up the users row.
 *   4. Return AppUser or null.
 */
import type { Cookies } from "@sveltejs/kit";
import {
    findUserByCognitoSub,
    findUserByComputingId,
    markLoginDeleted,
    updateUser,
    createUser,
    type UserUpdate,
} from "$lib/server/db/queries/users.js";
import type { AppUser } from "$lib/types/index.js";
import { getAuthConfig } from "./config.js";
import { parseUvaEmail } from "./email.js";
import { verifyIdToken, type CognitoIdTokenPayload } from "./verify.js";
import { deleteLogin, refresh as refreshTokens } from "./cognito.js";
import type { AuthTokens } from "./cognito.js";

// ---------------------------------------------------------------------------
// Cookie names
// ---------------------------------------------------------------------------

const ID_TOKEN_COOKIE = "tcf_id_token";
const ACCESS_TOKEN_COOKIE = "tcf_access_token";
const REFRESH_TOKEN_COOKIE = "tcf_refresh_token";
const LOGGED_IN_COOKIE = "logged_in";

// ---------------------------------------------------------------------------
// Cookie options helpers
// ---------------------------------------------------------------------------

function httpOnlyCookieOpts(): {
    path: string;
    httpOnly: true;
    secure: boolean;
    sameSite: "lax";
    maxAge: number;
    domain?: string;
} {
    const config = getAuthConfig();
    return {
        path: "/",
        httpOnly: true,
        secure: config.cookieSecure,
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 30, // 30 days (refresh token lifetime)
        ...(config.cookieDomain ? { domain: config.cookieDomain } : {}),
    };
}

function hintCookieOpts(): {
    path: string;
    httpOnly: false;
    secure: boolean;
    sameSite: "lax";
    maxAge: number;
    domain?: string;
} {
    const config = getAuthConfig();
    return {
        path: "/",
        httpOnly: false,
        secure: config.cookieSecure,
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 30,
        ...(config.cookieDomain ? { domain: config.cookieDomain } : {}),
    };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Set session cookies after successful sign-in or token refresh.
 * Call from login/callback routes after getting tokens from Cognito.
 */
export function setSession(cookies: Cookies, tokens: AuthTokens): void {
    const opts = httpOnlyCookieOpts();

    cookies.set(ID_TOKEN_COOKIE, tokens.idToken, opts);
    cookies.set(ACCESS_TOKEN_COOKIE, tokens.accessToken, opts);
    cookies.set(REFRESH_TOKEN_COOKIE, tokens.refreshToken, opts);

    // Non-httpOnly hint for client-side donut-hole hydration
    cookies.set(LOGGED_IN_COOKIE, "1", hintCookieOpts());
}

/**
 * Clear all session cookies. Call from logout routes.
 */
export function clearSession(cookies: Cookies): void {
    const config = getAuthConfig();
    const deleteOpts = {
        path: "/",
        ...(config.cookieDomain ? { domain: config.cookieDomain } : {}),
    };

    cookies.delete(ID_TOKEN_COOKIE, deleteOpts);
    cookies.delete(ACCESS_TOKEN_COOKIE, deleteOpts);
    cookies.delete(REFRESH_TOKEN_COOKIE, deleteOpts);
    cookies.delete(LOGGED_IN_COOKIE, deleteOpts);
}

/**
 * Get the authenticated user from session cookies.
 * Verifies the ID token, refreshes if expired, and returns an AppUser or null.
 *
 * This is what hooks.server.ts should call to populate event.locals.user.
 */
export async function getSessionUser(
    cookies: Cookies,
): Promise<AppUser | null> {
    const idToken = cookies.get(ID_TOKEN_COOKIE);
    const refreshToken = cookies.get(REFRESH_TOKEN_COOKIE);

    if (!idToken && !refreshToken) {
        return null;
    }

    // Try verifying the current ID token
    let claims: CognitoIdTokenPayload | null = null;
    if (idToken) {
        claims = await verifyIdToken(idToken);
    }

    // If ID token is invalid/expired but we have a refresh token, try refresh
    if (!claims && refreshToken) {
        // We need the username for SECRET_HASH computation during refresh.
        // Extract it from the expired token without verification (just decode).
        const username = extractUsernameFromExpiredToken(idToken);
        if (username) {
            const result = await refreshTokens(refreshToken, username);
            if (result.ok) {
                // Re-set cookies with new tokens
                setSession(cookies, result.tokens);
                claims = await verifyIdToken(result.tokens.idToken);
            }
        }
    }

    if (!claims) {
        // Token verification failed even after refresh — clear stale cookies
        if (idToken || refreshToken) {
            clearSession(cookies);
        }
        return null;
    }

    const user = await syncUserFromClaims(claims, { createMissing: false });
    if (!user) clearSession(cookies);
    return user;
}

/**
 * Ensure a `users` row exists for the authenticated Cognito user.
 * Creates a minimal row if missing; updates attributes if changed.
 * Returns the AppUser, or null when the token's email is not a verified UVA
 * address: any other domain could claim a UVA user's row by computing ID.
 */
export async function syncUserFromClaims(
    claims: CognitoIdTokenPayload,
    { createMissing = true }: { createMissing?: boolean } = {},
): Promise<AppUser | null> {
    // cognito-local may encode the claim as the string "true"
    if (String(claims.email_verified) !== "true") return null;

    const uva = parseUvaEmail(claims.email);
    if (!uva) return null;
    const { email, computingId } = uva;
    const firstName = (claims.given_name as string | undefined) ?? "";
    const lastName = (claims.family_name as string | undefined) ?? "";

    const { sub } = claims;
    const linked = await findUserByCognitoSub(sub);
    if (linked && (linked.deletedAt || !linked.isActive)) return null;
    const user = linked ?? (await findUserByComputingId(computingId));

    if (user) {
        if (!user.isActive) return null;
        if (!createMissing && !linked && (user.cognitoSub || !user.lastLogin)) {
            return null;
        }

        // Update attributes if they've changed
        const updates: UserUpdate = {
            cognitoSub: sub,
            lastLogin: new Date().toISOString(),
        };
        if (user.email !== email) updates.email = email;
        if (firstName && !user.firstName) updates.firstName = firstName;
        if (lastName && !user.lastName) updates.lastName = lastName;

        const updated = await updateUser(
            user.id,
            updates,
            createMissing ? undefined : sub,
        );
        if (!updated) return null;

        return {
            id: user.id,
            username: user.username,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            graduationYear: user.graduationYear,
            computingId: user.computingId,
        };
    }

    if (!createMissing) return null;

    // Create new user row
    const newUser = await createUser({
        email,
        computingId,
        firstName,
        lastName,
        cognitoSub: sub,
    });

    if (!newUser) return null;

    return {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        graduationYear: newUser.graduationYear,
        computingId: newUser.computingId,
    };
}

export async function finishAccountDeletion(
    userId: number,
    accessToken: string | undefined,
): Promise<boolean> {
    const result = accessToken ? await deleteLogin(accessToken) : undefined;
    if (!result?.ok && result?.code !== "USER_NOT_FOUND") {
        console.error(
            "[auth] Cognito login of a deleted account not deleted:",
            result?.code ?? "no access token",
        );
        return false;
    }

    try {
        await markLoginDeleted(userId);
    } catch {
        console.error("[auth] could not record a finished Cognito deletion");
    }
    return true;
}

// ---------------------------------------------------------------------------
// Internals
// ---------------------------------------------------------------------------

/**
 * Decode (without verifying) an expired JWT to extract the email/username for refresh.
 * This is safe because we're only using it to compute SECRET_HASH for the refresh call;
 * the actual auth is handled by Cognito validating the refresh token.
 */
function extractUsernameFromExpiredToken(
    token: string | undefined,
): string | null {
    if (!token) return null;
    try {
        const parts = token.split(".");
        if (parts.length !== 3) return null;
        const payload = JSON.parse(
            Buffer.from(parts[1], "base64url").toString("utf-8"),
        );
        // Cognito ID tokens have email in the claims
        return (
            (payload.email as string) ??
            (payload["cognito:username"] as string) ??
            null
        );
    } catch {
        return null;
    }
}
