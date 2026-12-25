import { redirect } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";

export const trailingSlash = "ignore";

export const GET: RequestHandler = ({ params }) => {
    redirect(301, `/${params.mnemonic.toUpperCase()}/${params.number}`);
};
