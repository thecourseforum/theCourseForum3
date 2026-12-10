import { redirect } from "@sveltejs/kit";
import type { Handle } from "@sveltejs/kit/hooks";
import { getSessionUser } from "$lib/server/auth";
import { resolveLegacyRedirect } from "$lib/server/redirects";

export const handle: Handle = async ({ event, resolve }) => {
    // ─── 1. AUTH: populate locals.user from session cookies ─────────────────
    const user = await getSessionUser(event.cookies);
    event.locals.user = user;

    // ─── 2. LEGACY 301 REDIRECTS ───────────────────────────────────────────
    const redirectResult = await resolveLegacyRedirect(event.url);
    if (redirectResult) {
        redirect(301, redirectResult.location);
    }

    // ─── 3. Resolve the request ────────────────────────────────────────────
    const response = await resolve(event);

    // ─── 4. Safety: if Set-Cookie present, ensure not publicly cached ──────
    if (response.headers.has("set-cookie")) {
        const cc = response.headers.get("cache-control") ?? "";
        if (cc.includes("public")) {
            response.headers.set("cache-control", "private, no-store");
        }
    }

    return response;
};
