/**
 * Auth module — public API for routes and hooks.
 *
 * This module provides the building blocks for native in-app authentication
 * backed by AWS Cognito. Routes (created in a later phase) call these functions;
 * hooks.server.ts calls getSessionUser() to populate event.locals.user.
 *
 * @example Usage in a login route (+server.ts):
 * ```ts
 * import { signIn, setSession } from '$lib/server/auth';
 *
 * const result = await signIn(email, password);
 * if (result.ok && 'tokens' in result) {
 *     setSession(cookies, result.tokens);
 * }
 * ```
 *
 * @example Usage in hooks.server.ts:
 * ```ts
 * import { getSessionUser } from '$lib/server/auth';
 *
 * export const handle: Handle = async ({ event, resolve }) => {
 *     event.locals.user = await getSessionUser(event.cookies);
 *     return resolve(event);
 * };
 * ```
 */

// Config
export { getAuthConfig, type AuthConfig } from "./config.js";

// Cognito operations (for routes: login, signup, confirm, forgot, etc.)
export {
    signIn,
    signUp,
    confirmSignUp,
    resendConfirmationCode,
    forgotPassword,
    confirmForgotPassword,
    refresh,
    globalSignOut,
    type AuthTokens,
    type SignInResult,
    type SignUpResult,
    type ConfirmResult,
    type RefreshResult,
    type GenericAuthResult,
    type ChallengeResult,
    type AuthErrorCode,
} from "./cognito.js";

// JWT verification (for advanced use; hooks normally use getSessionUser)
export {
    verifyIdToken,
    verifyAccessToken,
    type CognitoIdTokenPayload,
    type CognitoAccessTokenPayload,
} from "./verify.js";

export { AuthUnavailableError } from "./errors.js";

// Session/cookie management (for routes + hooks)
export {
    setSession,
    clearSession,
    getSessionUser,
    syncUserFromClaims,
} from "./session.js";
