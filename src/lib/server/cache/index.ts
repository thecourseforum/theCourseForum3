/**
 * Cache layer — public API for route authors.
 *
 * This module implements the "cache-until-invalidated" donut-hole design:
 *
 * 1. PUBLIC PAGE LOADS — call `setPublicCache(setHeaders, tags)` in your load function.
 *    This emits Cache-Control + Cache-Tag + xkey headers so Varnish/CDN caches
 *    the page until explicitly purged.
 *
 * 2. PRIVATE / PER-USER ROUTES — call `setPrivateNoStore(setHeaders)` in /me,
 *    /profile, /api/* handlers. These are never cached publicly.
 *
 * 3. WRITE ENDPOINTS — after a successful mutation, call:
 *    `await purgeTags(tagsForReviewWrite({ courseId, instructorId, ... }))`
 *    This evicts exactly the affected cache entries. Purge is best-effort
 *    (errors are logged and swallowed; writes never fail due to cache issues).
 *
 * @example
 * ```ts
 * // In a public +page.server.ts:
 * import { setPublicCache, courseTag, subdeptTag } from "$lib/server/cache";
 *
 * export const load: PageServerLoad = async ({ setHeaders, params }) => {
 *     setPublicCache(setHeaders, [courseTag(course.id), subdeptTag(params.mnemonic)]);
 *     return { course };
 * };
 * ```
 *
 * @example
 * ```ts
 * // In /me or /profile:
 * import { setPrivateNoStore } from "$lib/server/cache";
 *
 * export const load: PageServerLoad = async ({ setHeaders }) => {
 *     setPrivateNoStore(setHeaders);
 *     return { user };
 * };
 * ```
 *
 * @example
 * ```ts
 * // In a write endpoint (POST /api/reviews):
 * import { purgeTags, tagsForReviewWrite } from "$lib/server/cache";
 *
 * // After successful DB insert:
 * await purgeTags(tagsForReviewWrite({ courseId, instructorId, subdeptMnemonic, deptId, userId }));
 * ```
 */

// Tag constructors (single source of truth for tag string format)
export {
    courseTag,
    instructorTag,
    courseInstructorTag,
    subdeptTag,
    deptTag,
    schoolTag,
    userReviewsTag,
    searchTag,
    browseTag,
    globalTag,
    tagsForReviewWrite,
    tagsForGradeImport,
    tagsForCourseDataImport,
} from "./tags";
export type { ReviewWriteContext } from "./tags";

// Cache header helpers
export { setPublicCache, setPrivateNoStore, setPrivateShort } from "./headers";
export type { PublicCacheOptions } from "./headers";

// Purge system
export {
    purgeTags,
    purgeTagsWithRetry,
    getPurger,
    NoopPurger,
    VarnishXkeyPurger,
    CloudFrontCacheTagPurger,
} from "./purge";
export type { CachePurger } from "./purge";
