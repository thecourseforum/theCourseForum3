import type { Handle } from "@sveltejs/kit";
import { getSessionUser } from "$lib/server/auth";

export const handle: Handle = async ({ event, resolve }) => {
    // ─── 1. AUTH: populate locals.user from session cookies ─────────────────
    const user = await getSessionUser(event.cookies);
    event.locals.user = user;

    // ─── 2. Resolve the request ────────────────────────────────────────────
    const response = await resolve(event);

    // ─── 3. Safety: if Set-Cookie present, ensure not publicly cached ──────
    if (response.headers.has("set-cookie")) {
        const cc = response.headers.get("cache-control") ?? "";
        if (cc.includes("public")) {
            response.headers.set("cache-control", "private, no-store");
        }
    }

    return response;
};
