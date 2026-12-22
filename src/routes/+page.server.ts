import type { PageServerLoad } from "./$types";
import { setPublicCache, browseTag } from "$lib/server/cache";
import { db } from "$lib/server/db";
import { sql } from "drizzle-orm";

/**
 * Landing page load — anonymous, publicly cached.
 *
 * Loads recent review snippets for the spotlight marquee.
 * Does NOT read cookies/session (donut-hole rule).
 */
export const load: PageServerLoad = async ({ url, setHeaders }) => {
    setPublicCache(setHeaders, [browseTag()]);

    const mode = url.searchParams.get("mode") ?? "courses";
    const modeNoun: "course" | "club" = mode === "clubs" ? "club" : "course";

    // Fetch recent non-empty review snippets for the marquee
    let spotlightReviews: Array<{
        href: string;
        text: string;
        source: string;
    }>;

    try {
        const rows = await db.execute<{
            text: string;
            course_mnemonic: string;
            course_number: number;
            instructor_id: number;
            instructor_first_name: string;
            instructor_last_name: string;
        }>(sql`
            SELECT
                r.text,
                sd.mnemonic AS course_mnemonic,
                c.number AS course_number,
                i.id AS instructor_id,
                i.first_name AS instructor_first_name,
                i.last_name AS instructor_last_name
            FROM review r
            JOIN course c ON c.id = r.course_id
            JOIN subdepartment sd ON sd.id = c.subdepartment_id
            JOIN instructor i ON i.id = r.instructor_id
            WHERE r.hidden = false
              AND r.text != ''
              AND LENGTH(r.text) >= 30
              AND c.number BETWEEN 1000 AND 9999
              AND r.instructor_id IS NOT NULL
            ORDER BY r.created DESC
            LIMIT 10
        `);

        spotlightReviews = rows.map((r) => ({
            href: `/${r.course_mnemonic}/${r.course_number}/${r.instructor_id}`,
            text:
                r.text.length > 120
                    ? r.text.slice(0, 117).trimEnd() + "..."
                    : r.text,
            source: `${r.course_mnemonic} ${r.course_number} · ${r.instructor_first_name} ${r.instructor_last_name}`,
        }));
    } catch {
        // If the query fails (e.g. empty DB), the landing page still renders fine
        spotlightReviews = [];
    }

    return { spotlightReviews, modeNoun };
};
