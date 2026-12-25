import { redirect } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";

export const trailingSlash = "ignore";

export const GET: RequestHandler = ({ url }) => {
    redirect(301, `/profile/reviews${url.search}`);
};
