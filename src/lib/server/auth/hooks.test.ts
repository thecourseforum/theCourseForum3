import type { RequestEvent } from "@sveltejs/kit";
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
    type MockInstance,
} from "vitest";
import { AuthUnavailableError } from "./errors.js";

const getSessionUser = vi.hoisted(() => vi.fn());
vi.mock("$lib/server/auth", async () => ({
    ...(await import("./errors.js")),
    getSessionUser,
}));
vi.mock("$lib/server/redirects", () => ({
    resolveLegacyRedirect: async () => null,
}));

const { handle } = await import("../../../hooks.server.js");

function request() {
    const event = {
        cookies: {},
        locals: {},
        url: new URL("https://example.com/"),
    } as unknown as RequestEvent;
    const resolve = vi.fn(async () => new Response("page"));
    return { event, resolve };
}

describe("session handling in the server hook", () => {
    let logError: MockInstance<typeof console.error>;

    beforeEach(() => {
        getSessionUser.mockReset();
        logError = vi.spyOn(console, "error").mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("serves the page signed out and logs when auth is unavailable", async () => {
        const error = new AuthUnavailableError("keys unavailable");
        getSessionUser.mockRejectedValue(error);
        const { event, resolve } = request();

        const response = await handle({ event, resolve });

        expect(await response.text()).toBe("page");
        expect(event.locals.user).toBeNull();
        expect(logError).toHaveBeenCalledWith(expect.any(String), error);
    });

    it("does not hide other errors", async () => {
        const error = new Error("database down");
        getSessionUser.mockRejectedValue(error);
        const { event, resolve } = request();

        await expect(handle({ event, resolve })).rejects.toBe(error);
        expect(resolve).not.toHaveBeenCalled();
    });
});
