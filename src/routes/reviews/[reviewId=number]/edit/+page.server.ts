import type { PageServerLoad } from "./$types";
import { error, redirect } from "@sveltejs/kit";
import { setPrivateNoStore } from "$lib/server/cache";
import { getReviewForEdit } from "$lib/server/db/queries/mutations";
export const load: PageServerLoad = async ({
    locals,
    params,
    url,
    setHeaders,
}) => {
    setPrivateNoStore(setHeaders);
    if (!locals.user)
        redirect(
            302,
            "/auth/login?next=" + encodeURIComponent(url.pathname + url.search),
        );
    const id = Number(params.reviewId);
    if (id > 2147483647) error(404, "Review not found");
    const data = await getReviewForEdit(id, locals.user.id);
    if (!data) error(404, "Review not found");
    const r = data.review;
    const from = url.searchParams.get("from") ?? "";
    const path = from.split(/[?#]/)[0];
    const returnUrl =
        path === "/profile/reviews" ||
        path === `/${r.mnemonic}/${r.number}/${r.instructorId}`
            ? from
            : "/profile/reviews";
    return { ...data, id, returnUrl };
};
