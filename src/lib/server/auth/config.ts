/**
 * Auth configuration — zod-validated environment variables.
 *
 * COGNITO_ENDPOINT: when set (e.g. http://localhost:9229), routes the SDK
 * and JWT verifier at cognito-local for local dev. When unset, uses real AWS.
 */
import { z } from "zod";
const env = process.env;

const configSchema = z.object({
    /** AWS Cognito User Pool ID (e.g. us-east-1_Abc123) */
    userPoolId: z.string().min(1),
    /** App client ID */
    clientId: z.string().min(1),
    /** App client secret — optional (cognito-local typically has none) */
    clientSecret: z.string().optional(),
    /** AWS region (e.g. us-east-1) */
    region: z.string().min(1),
    /**
     * Custom endpoint for the Cognito SDK + JWT verifier.
     * Set to http://localhost:9229 for cognito-local in dev.
     * Leave unset for real AWS.
     */
    endpoint: z.string().url().optional(),
    /** Name of the session cookie */
    sessionCookieName: z.string().default("tcf_session"),
    /** Cookie domain (unset = current domain) */
    cookieDomain: z.string().optional(),
    /** Whether cookies should be Secure (true in prod) */
    cookieSecure: z.boolean().default(true),
});

export type AuthConfig = z.infer<typeof configSchema>;

function loadConfig(): AuthConfig {
    return configSchema.parse({
        userPoolId: env.COGNITO_USER_POOL_ID,
        clientId: env.COGNITO_CLIENT_ID,
        clientSecret: env.COGNITO_CLIENT_SECRET || undefined,
        region: env.COGNITO_REGION ?? "us-east-1",
        endpoint: env.COGNITO_ENDPOINT || undefined,
        sessionCookieName: env.SESSION_COOKIE_NAME ?? "tcf_session",
        cookieDomain: env.SESSION_COOKIE_DOMAIN || undefined,
        cookieSecure: env.SESSION_COOKIE_SECURE !== "false",
    });
}

/** Lazily-loaded, validated auth config. */
let _config: AuthConfig | undefined;
export function getAuthConfig(): AuthConfig {
    if (!_config) {
        _config = loadConfig();
    }
    return _config;
}
