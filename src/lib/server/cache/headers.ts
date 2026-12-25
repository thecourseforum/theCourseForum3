/**
 * Cache header helpers for SvelteKit route handlers.
 *
 * Header contract:
 * - `Cache-Control` — standard HTTP cache directive.
 * - `Cache-Tag` — comma-separated tags for CDN cache-tag purge.
 * - `xkey` — space-separated tags for Varnish xkey vmod purge.
 *
 * Both tag headers are emitted on every public-cacheable response so the system
 * works with Varnish xkey locally AND CDN cache-tag purge in production without
 * any code changes.
 *
 * DONUT-HOLE INVARIANT: Public-cached responses MUST be anonymous (no Set-Cookie,
 * no per-user data). Personalization is delivered via the uncached /me endpoint.
 * Callers must never call setPublicCache on a response that also sets cookies.
 */

type SetHeadersFn = (headers: Record<string, string>) => void;

export interface PublicCacheOptions {
    /** s-maxage in seconds (default: 604800 = 7 days) */
    sMaxAge?: number;
    /** stale-while-revalidate window in seconds (default: 86400 = 1 day) */
    swr?: number;
}

const DEFAULT_S_MAX_AGE = 604_800; // 7 days
const DEFAULT_SWR = 86_400; // 1 day

const alreadyPrivate = new WeakSet<SetHeadersFn>();

/**
 * Set public cache headers + cache tags on a SvelteKit response.
 *
 * @param setHeaders - SvelteKit's `setHeaders` function from a `load` or endpoint handler.
 * @param tags - Array of cache tag strings (from tags.ts constructors).
 * @param options - Optional overrides for s-maxage and stale-while-revalidate.
 *
 * IMPORTANT: Never call this on a response that also sets Set-Cookie.
 * The donut-hole model requires public-cached pages to be byte-identical
 * anonymous HTML. Per-user data is hydrated client-side from /me.
 *
 * @example
 * ```ts
 * // In a +page.server.ts load function:
 * export const load: PageServerLoad = async ({ setHeaders }) => {
 *     setPublicCache(setHeaders, [courseTag(123), subdeptTag("CS")]);
 *     return { ... };
 * };
 * ```
 */
export function setPublicCache(
    setHeaders: SetHeadersFn,
    tags: string[],
    options?: PublicCacheOptions,
): void {
    const sMaxAge = options?.sMaxAge ?? DEFAULT_S_MAX_AGE;
    const swr = options?.swr ?? DEFAULT_SWR;

    setHeaders({
        "Cache-Control": `public, s-maxage=${sMaxAge}, stale-while-revalidate=${swr}`,
        "Cache-Tag": tags.join(", "),
        // Varnish xkey vmod header (space-separated)
        xkey: tags.join(" "),
    });
}

/**
 * Set private, no-store headers for endpoints that return per-user data.
 * Use for: /me, /profile, /profile/reviews, write API responses.
 *
 * @example
 * ```ts
 * export const load: PageServerLoad = async ({ setHeaders }) => {
 *     setPrivateNoStore(setHeaders);
 *     return { user: ... };
 * };
 * ```
 */
export function setPrivateNoStore(setHeaders: SetHeadersFn): void {
    if (alreadyPrivate.has(setHeaders)) return;

    setHeaders({
        "Cache-Control": "private, no-store",
    });
    alreadyPrivate.add(setHeaders);
}

/**
 * Set private cache headers with a short max-age for lightly-personalized
 * but per-user-cacheable responses (e.g. user preferences, session status).
 *
 * @param setHeaders - SvelteKit's `setHeaders` function.
 * @param maxAge - max-age in seconds (browser-only cache lifetime).
 */
export function setPrivateShort(
    setHeaders: SetHeadersFn,
    maxAge: number,
): void {
    setHeaders({
        "Cache-Control": `private, max-age=${maxAge}`,
    });
}
