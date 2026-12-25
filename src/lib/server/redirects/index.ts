/**
 * Legacy URL redirect resolver.
 *
 * Implements the 301 redirect table from docs/routes.md.
 * Called early in hooks.server.ts before the request resolves.
 *
 * Design:
 * - Static rewrites (simple path transforms) are handled inline without DB.
 * - Numeric-ID legacy patterns (/course/<id>/..., /department/<id>/) require
 *   a lightweight DB lookup to resolve the id to a mnemonic+number pair.
 * - Returns null when no redirect applies (request should proceed normally).
 */
import { db } from "$lib/server/db/index.js";
import { courses, subdepartments } from "$lib/server/db/schema.js";
import { eq } from "drizzle-orm";

export interface RedirectResult {
    location: string;
    status: 301;
}

/**
 * Attempt to resolve a legacy redirect for the given URL.
 * Returns { location, status: 301 } if a redirect applies, or null otherwise.
 */
export async function resolveLegacyRedirect(
    url: URL,
): Promise<RedirectResult | null> {
    const pathname = url.pathname;

    // ─── Trailing-slash normalization (except root) ────────────────────────────
    if (pathname.length > 1 && pathname.endsWith("/")) {
        const stripped = pathname.slice(0, -1).replace(/^\/+/, "/");
        const search = url.search;
        return { location: stripped + search, status: 301 };
    }

    // ─── Static path rewrites ──────────────────────────────────────────────────
    const staticRedirects: Record<string, string> = {
        "/login": "/auth/login",
        "/cognito-callback": "/auth/callback",
        "/logout": "/auth/logout",
        "/reviews": "/profile/reviews",
    };

    const staticTarget = staticRedirects[pathname];
    if (staticTarget) {
        return { location: staticTarget + url.search, status: 301 };
    }

    // ─── Out-of-scope: clubs/*, schedule/* → /browse ──────────────────────────
    if (pathname.startsWith("/clubs") || pathname.startsWith("/schedule")) {
        return { location: "/browse", status: 301 };
    }

    // ─── /course/<MN>/<num> (mnemonic-style, just drop /course prefix) ────────
    const courseMnemonicMatch = pathname.match(
        /^\/course\/([A-Za-z]{1,5})\/(\d+)$/,
    );
    if (courseMnemonicMatch) {
        const mn = courseMnemonicMatch[1].toUpperCase();
        const num = courseMnemonicMatch[2];
        return { location: `/${mn}/${num}`, status: 301 };
    }

    // ─── /course/<id>/<instr>/sort=<m> (legacy path-based sort) ───────────────
    const courseIdInstrSortMatch = pathname.match(
        /^\/course\/(\d+)\/(\d+)\/sort=(.+)$/,
    );
    if (courseIdInstrSortMatch) {
        const courseId = parseInt(courseIdInstrSortMatch[1], 10);
        const instrId = courseIdInstrSortMatch[2];
        const sortMethod = courseIdInstrSortMatch[3];
        const resolved = await lookupCourseById(courseId);
        if (resolved) {
            return {
                location: `/${resolved.mnemonic}/${resolved.number}/${instrId}?sort=${sortMethod}`,
                status: 301,
            };
        }
        // Not found — fall through to let SvelteKit handle (will 404)
        return null;
    }

    // ─── /course/<id>/<instr> (numeric course id + instructor id) ─────────────
    const courseIdInstrMatch = pathname.match(/^\/course\/(\d+)\/(\d+)$/);
    if (courseIdInstrMatch) {
        const courseId = parseInt(courseIdInstrMatch[1], 10);
        const instrId = courseIdInstrMatch[2];
        const resolved = await lookupCourseById(courseId);
        if (resolved) {
            return {
                location: `/${resolved.mnemonic}/${resolved.number}/${instrId}`,
                status: 301,
            };
        }
        return null;
    }

    // ─── /course/<id> (bare numeric course id — no instructor) ────────────────
    const courseIdMatch = pathname.match(/^\/course\/(\d+)$/);
    if (courseIdMatch) {
        const courseId = parseInt(courseIdMatch[1], 10);
        const resolved = await lookupCourseById(courseId);
        if (resolved) {
            return {
                location: `/${resolved.mnemonic}/${resolved.number}`,
                status: 301,
            };
        }
        return null;
    }

    // /department/<id> is now a real route (department page) — no redirect needed.

    return null;
}

// ─── DB lookups (lightweight, single-row) ──────────────────────────────────

interface CourseIdResolution {
    mnemonic: string;
    number: number;
}

async function lookupCourseById(
    courseId: number,
): Promise<CourseIdResolution | null> {
    const rows = await db
        .select({
            mnemonic: subdepartments.mnemonic,
            number: courses.number,
        })
        .from(courses)
        .innerJoin(
            subdepartments,
            eq(courses.subdepartmentId, subdepartments.id),
        )
        .where(eq(courses.id, courseId))
        .limit(1);

    if (rows.length === 0) return null;
    return { mnemonic: rows[0].mnemonic, number: rows[0].number };
}
