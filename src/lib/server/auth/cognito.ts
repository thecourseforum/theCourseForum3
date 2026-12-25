/**
 * Cognito SDK wrapper — thin, typed layer over CognitoIdentityProviderClient.
 *
 * All expected auth failures return discriminated-union results (never throw).
 * Only unexpected SDK/network errors propagate as exceptions.
 */
import {
    CognitoIdentityProviderClient,
    InitiateAuthCommand,
    SignUpCommand,
    ConfirmSignUpCommand,
    ResendConfirmationCodeCommand,
    ForgotPasswordCommand,
    ConfirmForgotPasswordCommand,
    GlobalSignOutCommand,
    DeleteUserCommand,
    type AuthenticationResultType,
} from "@aws-sdk/client-cognito-identity-provider";
import { createHmac } from "node:crypto";
import { getAuthConfig } from "./config.js";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AuthTokens {
    idToken: string;
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}

export interface ChallengeResult {
    challengeName: string;
    session: string;
    challengeParameters: Record<string, string>;
}

export type SignInResult =
    | { ok: true; tokens: AuthTokens }
    | { ok: true; challenge: ChallengeResult }
    | { ok: false; code: AuthErrorCode; message: string };

export type SignUpResult =
    | { ok: true; userSub: string; confirmed: boolean }
    | { ok: false; code: AuthErrorCode; message: string };

export type ConfirmResult =
    | { ok: true }
    | { ok: false; code: AuthErrorCode; message: string };

export type RefreshResult =
    | { ok: true; tokens: AuthTokens }
    | { ok: false; code: AuthErrorCode; message: string };

export type GenericAuthResult =
    | { ok: true }
    | { ok: false; code: AuthErrorCode; message: string };

export type AuthErrorCode =
    | "INVALID_CREDENTIALS"
    | "USER_NOT_CONFIRMED"
    | "USER_EXISTS"
    | "CODE_MISMATCH"
    | "EXPIRED_CODE"
    | "LIMIT_EXCEEDED"
    | "USER_NOT_FOUND"
    | "INVALID_PASSWORD"
    | "UNKNOWN";

// ---------------------------------------------------------------------------
// Client singleton
// ---------------------------------------------------------------------------

let _client: CognitoIdentityProviderClient | undefined;

function getClient(): CognitoIdentityProviderClient {
    if (!_client) {
        const config = getAuthConfig();
        _client = new CognitoIdentityProviderClient({
            region: config.region,
            ...(config.endpoint
                ? {
                      endpoint: config.endpoint,
                      // cognito-local doesn't do real SigV4
                      credentials: {
                          accessKeyId: "local",
                          secretAccessKey: "local",
                      },
                  }
                : {}),
        });
    }
    return _client;
}

// ---------------------------------------------------------------------------
// SECRET_HASH computation
// ---------------------------------------------------------------------------

function computeSecretHash(username: string): string | undefined {
    const config = getAuthConfig();
    if (!config.clientSecret) return undefined;
    const hmac = createHmac("sha256", config.clientSecret);
    hmac.update(username + config.clientId);
    return hmac.digest("base64");
}

// ---------------------------------------------------------------------------
// Error mapping
// ---------------------------------------------------------------------------

function mapCognitoError(err: unknown): {
    code: AuthErrorCode;
    message: string;
} {
    if (err && typeof err === "object" && "name" in err) {
        const name = (err as { name: string }).name;
        switch (name) {
            case "NotAuthorizedException":
                return {
                    code: "INVALID_CREDENTIALS",
                    message: "Incorrect username or password.",
                };
            case "UserNotConfirmedException":
                return {
                    code: "USER_NOT_CONFIRMED",
                    message:
                        "Account not confirmed. Please check your email for a verification code.",
                };
            case "UsernameExistsException":
                return {
                    code: "USER_EXISTS",
                    message: "An account with this email already exists.",
                };
            case "CodeMismatchException":
                return {
                    code: "CODE_MISMATCH",
                    message:
                        "Invalid verification code. Please check and try again.",
                };
            case "ExpiredCodeException":
                return {
                    code: "EXPIRED_CODE",
                    message:
                        "Verification code has expired. Please request a new one.",
                };
            case "LimitExceededException":
            case "TooManyRequestsException":
                return {
                    code: "LIMIT_EXCEEDED",
                    message: "Too many attempts. Please try again later.",
                };
            case "UserNotFoundException":
                return {
                    code: "USER_NOT_FOUND",
                    message: "No account found with this email.",
                };
            case "InvalidPasswordException":
                return {
                    code: "INVALID_PASSWORD",
                    message:
                        "Password does not meet requirements (min 8 chars, upper+lower+number+symbol).",
                };
        }
    }
    return { code: "UNKNOWN", message: "An unexpected error occurred." };
}

// ---------------------------------------------------------------------------
// Auth operations
// ---------------------------------------------------------------------------

function extractTokens(result: AuthenticationResultType): AuthTokens {
    return {
        idToken: result.IdToken!,
        accessToken: result.AccessToken!,
        refreshToken: result.RefreshToken!,
        expiresIn: result.ExpiresIn ?? 3600,
    };
}

/**
 * Sign in with email/password via USER_PASSWORD_AUTH.
 * Returns tokens on success, a challenge if MFA/new-password required, or a typed error.
 */
export async function signIn(
    username: string,
    password: string,
): Promise<SignInResult> {
    const config = getAuthConfig();
    const secretHash = computeSecretHash(username);
    try {
        const res = await getClient().send(
            new InitiateAuthCommand({
                AuthFlow: "USER_PASSWORD_AUTH",
                ClientId: config.clientId,
                AuthParameters: {
                    USERNAME: username,
                    PASSWORD: password,
                    ...(secretHash ? { SECRET_HASH: secretHash } : {}),
                },
            }),
        );

        if (res.ChallengeName) {
            return {
                ok: true,
                challenge: {
                    challengeName: res.ChallengeName,
                    session: res.Session ?? "",
                    challengeParameters: (res.ChallengeParameters ??
                        {}) as Record<string, string>,
                },
            };
        }

        return { ok: true, tokens: extractTokens(res.AuthenticationResult!) };
    } catch (err) {
        return { ok: false, ...mapCognitoError(err) };
    }
}

/**
 * Register a new user. Attributes map to Cognito standard attributes.
 */
export async function signUp(
    email: string,
    password: string,
    attributes: { givenName?: string; familyName?: string } = {},
): Promise<SignUpResult> {
    const config = getAuthConfig();
    const secretHash = computeSecretHash(email);
    try {
        const res = await getClient().send(
            new SignUpCommand({
                ClientId: config.clientId,
                Username: email,
                Password: password,
                ...(secretHash ? { SecretHash: secretHash } : {}),
                UserAttributes: [
                    { Name: "email", Value: email },
                    ...(attributes.givenName
                        ? [{ Name: "given_name", Value: attributes.givenName }]
                        : []),
                    ...(attributes.familyName
                        ? [
                              {
                                  Name: "family_name",
                                  Value: attributes.familyName,
                              },
                          ]
                        : []),
                ],
            }),
        );

        return {
            ok: true,
            userSub: res.UserSub ?? "",
            confirmed: res.UserConfirmed ?? false,
        };
    } catch (err) {
        return { ok: false, ...mapCognitoError(err) };
    }
}

/**
 * Confirm sign-up with the verification code sent to email.
 */
export async function confirmSignUp(
    username: string,
    code: string,
): Promise<ConfirmResult> {
    const config = getAuthConfig();
    const secretHash = computeSecretHash(username);
    try {
        await getClient().send(
            new ConfirmSignUpCommand({
                ClientId: config.clientId,
                Username: username,
                ConfirmationCode: code,
                ...(secretHash ? { SecretHash: secretHash } : {}),
            }),
        );
        return { ok: true };
    } catch (err) {
        return { ok: false, ...mapCognitoError(err) };
    }
}

/**
 * Resend the confirmation code to the user's email.
 */
export async function resendConfirmationCode(
    username: string,
): Promise<GenericAuthResult> {
    const config = getAuthConfig();
    const secretHash = computeSecretHash(username);
    try {
        await getClient().send(
            new ResendConfirmationCodeCommand({
                ClientId: config.clientId,
                Username: username,
                ...(secretHash ? { SecretHash: secretHash } : {}),
            }),
        );
        return { ok: true };
    } catch (err) {
        return { ok: false, ...mapCognitoError(err) };
    }
}

/**
 * Initiate forgot-password flow — sends a reset code to email.
 */
export async function forgotPassword(
    username: string,
): Promise<GenericAuthResult> {
    const config = getAuthConfig();
    const secretHash = computeSecretHash(username);
    try {
        await getClient().send(
            new ForgotPasswordCommand({
                ClientId: config.clientId,
                Username: username,
                ...(secretHash ? { SecretHash: secretHash } : {}),
            }),
        );
        return { ok: true };
    } catch (err) {
        return { ok: false, ...mapCognitoError(err) };
    }
}

/**
 * Complete the forgot-password flow — confirm new password with code.
 */
export async function confirmForgotPassword(
    username: string,
    code: string,
    newPassword: string,
): Promise<ConfirmResult> {
    const config = getAuthConfig();
    const secretHash = computeSecretHash(username);
    try {
        await getClient().send(
            new ConfirmForgotPasswordCommand({
                ClientId: config.clientId,
                Username: username,
                ConfirmationCode: code,
                Password: newPassword,
                ...(secretHash ? { SecretHash: secretHash } : {}),
            }),
        );
        return { ok: true };
    } catch (err) {
        return { ok: false, ...mapCognitoError(err) };
    }
}

/**
 * Refresh tokens using a refresh token.
 * Note: REFRESH_TOKEN_AUTH uses the user's sub (from original sign-in) as username for SECRET_HASH.
 * The caller should pass the username/email that was used to sign in.
 */
export async function refresh(
    refreshToken: string,
    username: string,
): Promise<RefreshResult> {
    const config = getAuthConfig();
    const secretHash = computeSecretHash(username);
    try {
        const res = await getClient().send(
            new InitiateAuthCommand({
                AuthFlow: "REFRESH_TOKEN_AUTH",
                ClientId: config.clientId,
                AuthParameters: {
                    REFRESH_TOKEN: refreshToken,
                    ...(secretHash ? { SECRET_HASH: secretHash } : {}),
                },
            }),
        );

        const authResult = res.AuthenticationResult!;
        return {
            ok: true,
            tokens: {
                idToken: authResult.IdToken!,
                accessToken: authResult.AccessToken!,
                // Refresh token is NOT returned on refresh — keep the old one
                refreshToken: refreshToken,
                expiresIn: authResult.ExpiresIn ?? 3600,
            },
        };
    } catch (err) {
        return { ok: false, ...mapCognitoError(err) };
    }
}

/**
 * Global sign-out — invalidates all tokens for the user.
 */
export async function globalSignOut(
    accessToken: string,
): Promise<GenericAuthResult> {
    try {
        await getClient().send(
            new GlobalSignOutCommand({ AccessToken: accessToken }),
        );
        return { ok: true };
    } catch (err) {
        return { ok: false, ...mapCognitoError(err) };
    }
}

export async function deleteLogin(
    accessToken: string,
): Promise<GenericAuthResult> {
    try {
        await getClient().send(
            new DeleteUserCommand({ AccessToken: accessToken }),
        );
        return { ok: true };
    } catch (err) {
        return { ok: false, ...mapCognitoError(err) };
    }
}
