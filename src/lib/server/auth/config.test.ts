import { describe, it, expect, vi, beforeEach } from "vitest";

// The module caches config via a singleton. We re-import it for each test
// so the lazy-loaded configuration is reset.

describe("getAuthConfig", () => {
    beforeEach(() => {
        for (const key of Object.keys(process.env)) {
            if (
                key.startsWith("COGNITO_") ||
                key.startsWith("SESSION_COOKIE_")
            ) {
                delete process.env[key];
            }
        }
        // Reset the module registry so _config is re-evaluated
        vi.resetModules();
    });

    async function loadConfig() {
        const mod = await import("./config.js");
        return mod.getAuthConfig();
    }

    it("parses valid env into an AuthConfig", async () => {
        process.env.COGNITO_USER_POOL_ID = "us-east-1_Abc123";
        process.env.COGNITO_CLIENT_ID = "client-id-xyz";
        process.env.COGNITO_CLIENT_SECRET = "super-secret";
        process.env.COGNITO_REGION = "us-east-1";
        process.env.COGNITO_ENDPOINT = "http://localhost:9229";
        process.env.SESSION_COOKIE_NAME = "my_session";
        process.env.SESSION_COOKIE_DOMAIN = ".example.com";
        process.env.SESSION_COOKIE_SECURE = "true";

        const config = await loadConfig();

        expect(config.userPoolId).toBe("us-east-1_Abc123");
        expect(config.clientId).toBe("client-id-xyz");
        expect(config.clientSecret).toBe("super-secret");
        expect(config.region).toBe("us-east-1");
        expect(config.endpoint).toBe("http://localhost:9229");
        expect(config.sessionCookieName).toBe("my_session");
        expect(config.cookieDomain).toBe(".example.com");
        expect(config.cookieSecure).toBe(true);
    });

    it("applies defaults: region='us-east-1', sessionCookieName='tcf_session', cookieSecure=true", async () => {
        process.env.COGNITO_USER_POOL_ID = "us-east-1_Pool";
        process.env.COGNITO_CLIENT_ID = "test-client";

        const config = await loadConfig();

        expect(config.region).toBe("us-east-1");
        expect(config.sessionCookieName).toBe("tcf_session");
        expect(config.cookieSecure).toBe(true);
    });

    it("endpoint is undefined when COGNITO_ENDPOINT is unset", async () => {
        process.env.COGNITO_USER_POOL_ID = "us-east-1_Pool";
        process.env.COGNITO_CLIENT_ID = "test-client";

        const config = await loadConfig();

        expect(config.endpoint).toBeUndefined();
    });

    it("endpoint is undefined when COGNITO_ENDPOINT is empty string", async () => {
        process.env.COGNITO_USER_POOL_ID = "us-east-1_Pool";
        process.env.COGNITO_CLIENT_ID = "test-client";
        process.env.COGNITO_ENDPOINT = "";

        const config = await loadConfig();

        expect(config.endpoint).toBeUndefined();
    });

    it("clientSecret is undefined when COGNITO_CLIENT_SECRET is empty", async () => {
        process.env.COGNITO_USER_POOL_ID = "us-east-1_Pool";
        process.env.COGNITO_CLIENT_ID = "test-client";
        process.env.COGNITO_CLIENT_SECRET = "";

        const config = await loadConfig();

        expect(config.clientSecret).toBeUndefined();
    });

    it("cookieSecure is false when SESSION_COOKIE_SECURE='false'", async () => {
        process.env.COGNITO_USER_POOL_ID = "us-east-1_Pool";
        process.env.COGNITO_CLIENT_ID = "test-client";
        process.env.SESSION_COOKIE_SECURE = "false";

        const config = await loadConfig();

        expect(config.cookieSecure).toBe(false);
    });

    it("throws ZodError when COGNITO_USER_POOL_ID is missing", async () => {
        process.env.COGNITO_CLIENT_ID = "test-client";

        await expect(loadConfig()).rejects.toThrow();
    });

    it("throws ZodError when COGNITO_CLIENT_ID is missing", async () => {
        process.env.COGNITO_USER_POOL_ID = "us-east-1_Pool";

        await expect(loadConfig()).rejects.toThrow();
    });

    it("throws ZodError when COGNITO_ENDPOINT is not a valid URL", async () => {
        process.env.COGNITO_USER_POOL_ID = "us-east-1_Pool";
        process.env.COGNITO_CLIENT_ID = "test-client";
        process.env.COGNITO_ENDPOINT = "not-a-url";

        await expect(loadConfig()).rejects.toThrow();
    });
});
