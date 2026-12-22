import { error, redirect } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import {
    getCourseByMnemonicNumber,
    getInstructorById,
    getPaginatedReviewsForCourseInstructor,
    getCourseInstructorReviewStats,
    getCourseInstructorGrades,
    getSectionsForCourseInstructor,
    getReviewLLMSummary,
    getSemesterLastTaughtForPair,
    type ReviewSortMethod,
} from "$lib/server/db/queries";
import {
    setPublicCache,
    courseInstructorTag,
    courseTag,
    instructorTag,
    subdeptTag,
} from "$lib/server/cache";

const VALID_SORTS: ReviewSortMethod[] = [
    "recent",
    "helpful",
    "highest",
    "lowest",
];

const REVIEWS_PER_PAGE = 10;

export const load: PageServerLoad = async ({ params, url, setHeaders }) => {
    const mnemonic = params.mnemonic.toUpperCase();
    const courseNumber = parseInt(params.number, 10);
    const instructorId = parseInt(params.instructorId, 10);

    // Redirect to canonical uppercase mnemonic if needed
    if (params.mnemonic !== mnemonic) {
        redirect(301, `/${mnemonic}/${params.number}/${params.instructorId}`);
    }

    // Parse sort from query string
    const sortParam = url.searchParams.get("sort") ?? "recent";
    const sort: ReviewSortMethod = VALID_SORTS.includes(
        sortParam as ReviewSortMethod,
    )
        ? (sortParam as ReviewSortMethod)
        : "recent";

    // Parse page from query string
    const pageParam = url.searchParams.get("page");
    const page = pageParam ? Math.max(1, parseInt(pageParam, 10) || 1) : 1;

    // Load course
    const course = await getCourseByMnemonicNumber(mnemonic, courseNumber);
    if (!course) {
        error(404, "Course not found");
    }

    // Load instructor
    const instructor = await getInstructorById(instructorId);
    if (!instructor) {
        error(404, "Instructor not found");
    }

    // Load reviews (paginated), count, grades, sections, summary, and semester last taught in parallel
    const [
        paginatedReviews,
        reviewStats,
        grades,
        sectionsResult,
        reviewSummary,
        semesterLastTaught,
    ] = await Promise.all([
        getPaginatedReviewsForCourseInstructor(
            course.id,
            instructorId,
            sort,
            page,
            REVIEWS_PER_PAGE,
        ),
        getCourseInstructorReviewStats(course.id, instructorId),
        getCourseInstructorGrades(course.id, instructorId),
        getSectionsForCourseInstructor(course.id, instructorId),
        getReviewLLMSummary(course.id, instructorId),
        getSemesterLastTaughtForPair(course.id, instructorId),
    ]);

    // Extract review IDs for client-side /api/me hydration
    const reviewIds = paginatedReviews.items.map((r) => r.id);

    // Set public cache headers (anonymous page)
    setPublicCache(setHeaders, [
        courseInstructorTag(course.id, instructorId),
        courseTag(course.id),
        instructorTag(instructorId),
        subdeptTag(mnemonic),
    ]);

    return {
        course: {
            id: course.id,
            title: course.title,
            number: course.number,
            mnemonic: course.mnemonic,
            combinedMnemonicNumber: course.combinedMnemonicNumber,
            subdepartment: course.subdepartment,
            department: course.department,
            school: course.school,
        },
        instructor: {
            id: instructor.id,
            firstName: instructor.firstName,
            lastName: instructor.lastName,
            fullName: instructor.fullName,
        },
        reviews: paginatedReviews.items.map((r) => ({
            id: String(r.id),
            authorName: "Anonymous",
            semester: r.semesterLabel,
            createdAt: r.created,
            grade: r.grade,
            editedAt: r.editedAt,
            text: r.text || null,
            instructor: r.instructorRating,
            difficulty: r.difficulty,
            enjoyability: r.enjoyability,
            recommendability: r.recommendability,
            amountReading: r.amountReading,
            amountWriting: r.amountWriting,
            amountGroup: r.amountGroup,
            amountHomework: r.amountHomework,
            totalHours: r.hoursPerWeek,
            sumVotes: r.sumVotes,
        })),
        reviewIds,
        reviewCount: reviewStats.reviewCount,
        ratingAverages: reviewStats.ratingAverages,
        grades: grades
            ? {
                  grades: {
                      a_plus: grades.aPlus,
                      a: grades.a,
                      a_minus: grades.aMinus,
                      b_plus: grades.bPlus,
                      b: grades.b,
                      b_minus: grades.bMinus,
                      c_plus: grades.cPlus,
                      c: grades.c,
                      c_minus: grades.cMinus,
                      dfw: grades.dfw,
                  },
                  averageGpa: grades.averageGpa,
                  totalEnrolled: grades.totalEnrolled,
              }
            : null,
        sort,
        page,
        totalPages: paginatedReviews.totalPages,
        sections: sectionsResult.sections,
        semCode: sectionsResult.semCode,
        isCurrentSemester: sectionsResult.isCurrentSemester,
        reviewSummary,
        semesterLastTaught: semesterLastTaught ?? "Unknown",
    };
};
