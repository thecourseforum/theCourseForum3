import { error, redirect } from "@sveltejs/kit";
import { getCourseById } from "$lib/server/db/queries";
import type { RequestHandler } from "./$types";

export const trailingSlash = "ignore";

export const GET: RequestHandler = async ({ params }) => {
    const course = await getCourseById(Number(params.courseId));
    if (!course) error(404, "Course not found");

    redirect(
        301,
        `/${course.mnemonic}/${course.number}/${params.instructorId}?sort=${encodeURIComponent(params.sort)}`,
    );
};
