import { createServer, type Server } from "node:http";
import { generateKeyPairSync, sign, type KeyObject } from "node:crypto";
import type { AddressInfo } from "node:net";
import {
    afterAll,
    afterEach,
    beforeAll,
    beforeEach,
    describe,
    expect,
    it,
    vi,
    type MockInstance,
} from "vitest";

const POOL_ID = "us-east-1_Abc123";
const CLIENT_ID = "test-client";
const KEY_ID = "test-key";
const AWS_ISSUER = `https://cognito-idp.us-east-1.amazonaws.com/${POOL_ID}`;

const config = vi.hoisted(() => ({
    userPoolId: "",
    clientId: "",
    endpoint: undefined as string | undefined,
}));
const getAuthConfig = vi.hoisted(() => vi.fn());
vi.mock("./config.js", () => ({ getAuthConfig }));

const signingKeys = generateKeyPairSync("rsa", { modulusLength: 2048 });
const otherKeys = generateKeyPairSync("rsa", { modulusLength: 2048 });
const jwks = JSON.stringify({
    keys: [
        {
            ...signingKeys.publicKey.export({ format: "jwk" }),
            kid: KEY_ID,
            alg: "RS256",
            use: "sig",
        },
    ],
});

let server: Server;
let endpoint: string;
let keyServerStatus = 200;
let warn: MockInstance<typeof console.warn>;

function encode(value: object) {
    return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function createToken(
    claims: Record<string, unknown>,
    {
        key = signingKeys.privateKey,
        kid = KEY_ID,
    }: { key?: KeyObject; kid?: string } = {},
) {
    const now = Math.floor(Date.now() / 1000);
    const content = [
        encode({ alg: "RS256", typ: "JWT", kid }),
        encode({ sub: "user", iat: now, exp: now + 600, ...claims }),
    ].join(".");
    const signature = sign("sha256", Buffer.from(content), key);
    return `${content}.${signature.toString("base64url")}`;
}

function loadVerify() {
    return import("./verify.js");
}

beforeAll(async () => {
    server = createServer((_request, response) => {
        response.writeHead(keyServerStatus, {
            "content-type": "application/json",
        });
        response.end(jwks);
    });
    await new Promise<void>((resolve) =>
        server.listen(0, "localhost", resolve),
    );
    endpoint = `http://localhost:${(server.address() as AddressInfo).port}`;
});

afterAll(async () => {
    await new Promise((resolve) => server.close(resolve));
});

beforeEach(() => {
    vi.resetModules();
    keyServerStatus = 200;
    Object.assign(config, {
        userPoolId: POOL_ID,
        clientId: CLIENT_ID,
        endpoint,
    });
    getAuthConfig.mockReset().mockReturnValue(config);
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe("with a custom Cognito endpoint", () => {
    const idClaims = () => ({
        iss: `${endpoint}/${POOL_ID}`,
        aud: CLIENT_ID,
        token_use: "id",
    });

    it("accepts an ID token from the endpoint", async () => {
        const { verifyIdToken } = await loadVerify();
        const payload = await verifyIdToken(createToken(idClaims()));
        expect(payload?.sub).toBe("user");
        expect(warn).not.toHaveBeenCalled();
    });

    it("accepts the 0.0.0.0 issuer used by cognito-local", async () => {
        const { verifyIdToken } = await loadVerify();
        const iss = idClaims().iss.replace("localhost", "0.0.0.0");
        const payload = await verifyIdToken(
            createToken({ ...idClaims(), iss }),
        );
        expect(payload?.sub).toBe("user");
    });

    it("accepts an access token without an audience", async () => {
        const { verifyAccessToken } = await loadVerify();
        const payload = await verifyAccessToken(
            createToken({ iss: idClaims().iss, token_use: "access" }),
        );
        expect(payload?.sub).toBe("user");
    });

    it("returns null for an expired token without logging", async () => {
        const { verifyIdToken } = await loadVerify();
        const exp = Math.floor(Date.now() / 1000) - 10;
        const token = createToken({ ...idClaims(), exp });
        expect(await verifyIdToken(token)).toBeNull();
        expect(warn).not.toHaveBeenCalled();
    });

    it.each([
        [
            "invalid audience",
            () => createToken({ ...idClaims(), aud: "other-client" }),
        ],
        [
            "unrecognized issuer",
            () => createToken({ ...idClaims(), iss: "https://example.com" }),
        ],
        [
            "invalid signature",
            () => createToken(idClaims(), { key: otherKeys.privateKey }),
        ],
        [
            "unknown signing key",
            () => createToken(idClaims(), { kid: "other-key" }),
        ],
        ["malformed token", () => "not-a-token"],
    ])("rejects and logs: %s", async (reason, getToken) => {
        const { verifyIdToken } = await loadVerify();
        const token = getToken();
        expect(await verifyIdToken(token)).toBeNull();
        expect(warn.mock.calls).toEqual([
            [`[auth] rejected ID token: ${reason}`],
        ]);
    });

    it("throws when the signing keys cannot be fetched, then recovers", async () => {
        const { verifyIdToken } = await loadVerify();
        const token = createToken(idClaims());

        keyServerStatus = 503;
        await expect(verifyIdToken(token)).rejects.toMatchObject({
            name: "AuthUnavailableError",
            cause: expect.any(Error),
        });

        keyServerStatus = 200;
        expect((await verifyIdToken(token))?.sub).toBe("user");
    });

    it("throws when the auth config is invalid", async () => {
        const cause = new Error("missing config");
        getAuthConfig.mockImplementation(() => {
            throw cause;
        });
        const { verifyIdToken } = await loadVerify();
        await expect(verifyIdToken("token")).rejects.toMatchObject({
            name: "AuthUnavailableError",
            cause,
        });
    });
});

describe("with AWS Cognito", () => {
    const idClaims = { iss: AWS_ISSUER, aud: CLIENT_ID, token_use: "id" };
    const accessClaims = {
        iss: AWS_ISSUER,
        client_id: CLIENT_ID,
        token_use: "access",
    };

    const fetchKeys = vi.fn<(uri: string) => Promise<ArrayBuffer>>();

    beforeEach(async () => {
        config.endpoint = undefined;
        fetchKeys
            .mockReset()
            .mockImplementation(
                async () =>
                    new TextEncoder().encode(jwks).buffer as ArrayBuffer,
            );
        const { SimpleFetcher } = await import("aws-jwt-verify/https");
        vi.spyOn(SimpleFetcher.prototype, "fetch").mockImplementation(
            fetchKeys,
        );
    });

    it("accepts ID and access tokens from the user pool", async () => {
        const { verifyIdToken, verifyAccessToken } = await loadVerify();
        expect((await verifyIdToken(createToken(idClaims)))?.sub).toBe("user");
        expect((await verifyAccessToken(createToken(accessClaims)))?.sub).toBe(
            "user",
        );
        expect(fetchKeys).toHaveBeenCalledWith(
            `${AWS_ISSUER}/.well-known/jwks.json`,
        );
        expect(warn).not.toHaveBeenCalled();
    });

    it.each([
        ["invalid token use", { ...idClaims, token_use: "access" }],
        ["invalid client ID", { ...idClaims, aud: "other-client" }],
        [
            "unrecognized issuer",
            { ...idClaims, iss: `${AWS_ISSUER}-other-pool` },
        ],
    ])("rejects and logs: %s", async (reason, claims) => {
        const { verifyIdToken } = await loadVerify();
        expect(await verifyIdToken(createToken(claims))).toBeNull();
        expect(warn.mock.calls).toEqual([
            [`[auth] rejected ID token: ${reason}`],
        ]);
    });

    it("throws when the signing keys cannot be fetched", async () => {
        const cause = new Error("network down");
        fetchKeys.mockRejectedValue(cause);
        const { verifyIdToken } = await loadVerify();
        await expect(
            verifyIdToken(createToken(idClaims)),
        ).rejects.toMatchObject({ name: "AuthUnavailableError", cause });
    });
});
