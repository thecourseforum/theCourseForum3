/**
 * JWT verification via aws-jwt-verify.
 *
 * Uses CognitoJwtVerifier for real AWS (prod/staging).
 * Uses JwtRsaVerifier with custom issuer/jwksUri/fetcher for cognito-local (dev),
 * since cognito-local issues tokens with issuer=http://0.0.0.0:9229/<poolId>
 * and the default aws-jwt-verify fetcher only supports HTTPS.
 */
import { CognitoJwtVerifier, JwtRsaVerifier } from "aws-jwt-verify";
import {
    CognitoJwtInvalidClientIdError,
    CognitoJwtInvalidTokenUseError,
    JwtExpiredError,
    JwtInvalidAudienceError,
    JwtInvalidClaimError,
    JwtInvalidIssuerError,
    JwtInvalidSignatureAlgorithmError,
    JwtInvalidSignatureError,
    JwtParseError,
    JwtWithoutValidKidError,
    KidNotFoundInJwksError,
    ParameterValidationError,
} from "aws-jwt-verify/error";
import { SimpleJwksCache } from "aws-jwt-verify/jwk";
import type {
    CognitoIdTokenPayload,
    CognitoAccessTokenPayload,
    JwtPayload,
} from "aws-jwt-verify/jwt-model";
import type { Fetcher } from "aws-jwt-verify/https";
import { getAuthConfig } from "./config.js";
import { AuthUnavailableError } from "./errors.js";

// Re-export payload types for consumers
export type { CognitoIdTokenPayload, CognitoAccessTokenPayload };

// ---------------------------------------------------------------------------
// HTTP fetcher for cognito-local (which uses http://, not https://)
// ---------------------------------------------------------------------------

class HttpFetcher implements Fetcher {
    async fetch(uri: string): Promise<ArrayBuffer> {
        const res = await fetch(uri);
        if (!res.ok) {
            throw new Error(
                `Failed to fetch ${uri}: ${res.status} ${res.statusText}`,
            );
        }
        return res.arrayBuffer();
    }
}

// ---------------------------------------------------------------------------
// Verifier factories (lazy singletons)
// ---------------------------------------------------------------------------

interface Verifier {
    verify(token: string): Promise<JwtPayload>;
}

let _idVerifier: Verifier | null = null;
let _accessVerifier: Verifier | null = null;

function getIdVerifier(): Verifier {
    if (!_idVerifier) {
        const config = getAuthConfig();

        if (config.endpoint) {
            // cognito-local: custom issuer + JWKS URI.
            // cognito-local uses 0.0.0.0 as issuer in its tokens regardless of
            // how you connect to it, so accept both localhost and 0.0.0.0 variants.
            const endpointUrl = new URL(config.endpoint);
            const issuers = [
                `${config.endpoint}/${config.userPoolId}`,
                ...(endpointUrl.hostname === "localhost"
                    ? [
                          `http://0.0.0.0:${endpointUrl.port}/${config.userPoolId}`,
                      ]
                    : endpointUrl.hostname === "0.0.0.0"
                      ? [
                            `http://localhost:${endpointUrl.port}/${config.userPoolId}`,
                        ]
                      : []),
            ];
            const jwksUri = `${config.endpoint}/${config.userPoolId}/.well-known/jwks.json`;

            // Custom JWKS cache with HTTP fetcher (aws-jwt-verify defaults to HTTPS only)
            const jwksCache = new SimpleJwksCache({
                fetcher: new HttpFetcher(),
            });

            _idVerifier = JwtRsaVerifier.create(
                issuers.map((issuer) => ({
                    issuer,
                    jwksUri,
                    audience: config.clientId,
                })),
                { jwksCache },
            );
        } else {
            // Real AWS Cognito
            _idVerifier = CognitoJwtVerifier.create({
                userPoolId: config.userPoolId,
                clientId: config.clientId,
                tokenUse: "id",
            });
        }
    }
    return _idVerifier;
}

function getAccessVerifier(): Verifier {
    if (!_accessVerifier) {
        const config = getAuthConfig();

        if (config.endpoint) {
            // cognito-local: custom issuer + JWKS URI.
            const endpointUrl = new URL(config.endpoint);
            const issuers = [
                `${config.endpoint}/${config.userPoolId}`,
                ...(endpointUrl.hostname === "localhost"
                    ? [
                          `http://0.0.0.0:${endpointUrl.port}/${config.userPoolId}`,
                      ]
                    : endpointUrl.hostname === "0.0.0.0"
                      ? [
                            `http://localhost:${endpointUrl.port}/${config.userPoolId}`,
                        ]
                      : []),
            ];
            const jwksUri = `${config.endpoint}/${config.userPoolId}/.well-known/jwks.json`;

            const jwksCache = new SimpleJwksCache({
                fetcher: new HttpFetcher(),
            });

            _accessVerifier = JwtRsaVerifier.create(
                issuers.map((issuer) => ({
                    issuer,
                    jwksUri,
                    audience: null as unknown as string, // access tokens don't have aud
                })),
                { jwksCache },
            );
        } else {
            // Real AWS Cognito
            _accessVerifier = CognitoJwtVerifier.create({
                userPoolId: config.userPoolId,
                clientId: config.clientId,
                tokenUse: "access",
            });
        }
    }
    return _accessVerifier;
}

// ---------------------------------------------------------------------------
// Public verification functions
// ---------------------------------------------------------------------------

const TOKEN_REJECTIONS = [
    [JwtParseError, "malformed token"],
    [JwtWithoutValidKidError, "missing key ID"],
    [KidNotFoundInJwksError, "unknown signing key"],
    [JwtInvalidSignatureError, "invalid signature"],
    [JwtInvalidSignatureAlgorithmError, "invalid signature algorithm"],
    [JwtInvalidIssuerError, "invalid issuer"],
    [ParameterValidationError, "unrecognized issuer"],
    [JwtInvalidAudienceError, "invalid audience"],
    [CognitoJwtInvalidClientIdError, "invalid client ID"],
    [CognitoJwtInvalidTokenUseError, "invalid token use"],
    [JwtInvalidClaimError, "invalid claim"],
] as const;

async function verifyToken(
    kind: "ID" | "access",
    getVerifier: () => Verifier,
    token: string,
): Promise<JwtPayload | null> {
    let verifier: Verifier;
    try {
        verifier = getVerifier();
    } catch (error) {
        throw new AuthUnavailableError(
            `Could not set up the ${kind} token verifier`,
            { cause: error },
        );
    }

    try {
        return await verifier.verify(token);
    } catch (error) {
        if (error instanceof JwtExpiredError) return null;

        const rejection = TOKEN_REJECTIONS.find(
            ([errorClass]) => error instanceof errorClass,
        );
        if (rejection) {
            console.warn(`[auth] rejected ${kind} token: ${rejection[1]}`);
            return null;
        }

        throw new AuthUnavailableError(`Could not verify the ${kind} token`, {
            cause: error,
        });
    }
}

export async function verifyIdToken(
    token: string,
): Promise<CognitoIdTokenPayload | null> {
    const payload = await verifyToken("ID", getIdVerifier, token);
    return payload as unknown as CognitoIdTokenPayload | null;
}

export async function verifyAccessToken(
    token: string,
): Promise<CognitoAccessTokenPayload | null> {
    const payload = await verifyToken("access", getAccessVerifier, token);
    return payload as unknown as CognitoAccessTokenPayload | null;
}
