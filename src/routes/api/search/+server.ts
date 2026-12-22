import { json } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import { setPublicCache, searchTag } from "$lib/server/cache";
import { searchAll } from "$lib/server/db/queries";

/**
 * GET /api/search?q=&mode=
 *
 * JSON autocomplete endpoint for SearchBar typeahead.
 * Returns compact results from searchAll with small limits.
 *
 * Public short cache — search results are user-neutral and keyed by q+mode.
 * Uses a short s-maxage (60s) so autocomplete stays reasonably fresh
 * without hammering the DB on every keystroke.
 */
export const GET: RequestHandler = async ({ url, setHeaders }) => {
    const q = url.searchParams.get("q")?.trim() ?? "";

    setPublicCache(setHeaders, [searchTag()], { sMaxAge: 60, swr: 30 });

    if (!q) {
        return json({
            courses: [],
            instructors: [],
            subdepartments: [],
        });
    }

    const results = await searchAll(q, {
        courseLimit: 5,
        instructorLimit: 5,
        subdeptLimit: 3,
    });

    return json(results);
};
