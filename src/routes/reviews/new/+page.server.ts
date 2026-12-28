import type { PageServerLoad } from "./$types";
import { redirect } from "@sveltejs/kit";
import { setPrivateNoStore } from "$lib/server/cache";
import { db } from "$lib/server/db";
import { sql } from "drizzle-orm";

/**
 * /reviews/new — PRIVATE page for writing a new review.
 *
 * Requires authentication (redirects to /auth/login if no user).
 * Optionally pre-fills course and instructor from query params:
 *   ?course=<courseId>&instructor=<instructorId>
 */
export const load: PageServerLoad = async ({ locals, setHeaders, url }) => {
    if (!locals.user) {
        redirect(
            302,
            `/auth/login?redirectTo=${encodeURIComponent(url.pathname + url.search)}`,
        );
    }

    setPrivateNoStore(setHeaders);

    // Optionally resolve initial course from ?course= query param
    let initialCourse:
        | { id: string; mnemonic: string; number: string; title: string }
        | undefined;
    const courseParam = url.searchParams.get("course");

    if (courseParam) {
        const courseId = parseInt(courseParam, 10);
        if (!isNaN(courseId)) {
            const rows = await db.execute<{
                id: number;
                title: string;
                number: number;
                mnemonic: string;
            }>(sql`
                SELECT c.id, c.title, c.number, sd.mnemonic
                FROM course c
                JOIN subdepartment sd ON sd.id = c.subdepartment_id
                WHERE c.id = ${courseId}
                LIMIT 1
            `);

            if (rows.length > 0) {
                const row = rows[0];
                initialCourse = {
                    id: String(row.id),
                    mnemonic: row.mnemonic,
                    number: String(row.number),
                    title: row.title,
                };
            }
        }
    }

    // Optionally resolve initial instructor from ?instructor= query param
    let initialInstructor: { id: string; name: string } | undefined;
    const instructorParam = url.searchParams.get("instructor");

    if (instructorParam) {
        const instructorId = parseInt(instructorParam, 10);
        if (!isNaN(instructorId)) {
            const rows = await db.execute<{
                id: number;
                full_name: string;
            }>(sql`
                SELECT id, full_name
                FROM instructor
                WHERE id = ${instructorId} AND hidden = false
                LIMIT 1
            `);

            if (rows.length > 0) {
                const row = rows[0];
                initialInstructor = {
                    id: String(row.id),
                    name: row.full_name,
                };
            }
        }
    }

    return {
        initialCourse,
        initialInstructor,
    };
};
