/**
 * Query module re-exports.
 * Import from '$lib/server/db/queries' in route load functions.
 */

export {
    getCourseById,
    getCourseByMnemonicNumber,
    getCourseInstructors,
    listCoursesBySubdepartment,
    getCourseDisciplines,
    getLatestSemesterLabel,
    getSectionsForCourseInstructor,
    getReviewLLMSummary,
    getSemesterLastTaughtForPair,
    type CourseDetail,
    type CourseInstructorSummary,
    type CourseListItem,
    type SectionData,
    type ReviewSummaryData,
} from "./courses";

export {
    getInstructorById,
    type InstructorDetail,
    type InstructorCourseBreakdown,
} from "./instructors";

export {
    getReviewsForCourseInstructor,
    getCourseInstructorReviewStats,
    getPaginatedReviewsForCourseInstructor,
    getReviewsByUser,
    type ReviewListItem,
    type UserReviewItem,
    type UserReviewsResult,
} from "./reviews";

export {
    getCourseInstructorGrades,
    getCourseGrades,
    type GradeBuckets,
} from "./grades";

export {
    searchCourses,
    searchInstructors,
    searchSubdepartments,
    searchAll,
    type CourseSearchResult,
    type InstructorSearchResult,
    type SubdepartmentSearchResult,
    type SearchAllResult,
} from "./search";

export {
    getSchoolsWithDepartments,
    advancedSearch,
    type BrowseSchool,
    type BrowseDepartment,
    type AdvancedSearchFilters,
    type AdvancedSearchCourse,
} from "./browse";

export { getMePersonalization, type MePersonalizationData } from "./me";

export {
    getDepartmentById,
    listCoursesByDepartment,
    type DepartmentInfo,
    type DepartmentCoursesResult,
} from "./departments";

export {
    formatSemesterLabel,
    formatMnemonicNumber,
    paginate,
    type PaginatedResult,
    type ReviewSortMethod,
    RATING_FORMULA,
    ratingFormulaSql,
} from "./helpers";
