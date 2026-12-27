export const RECENT_COURSES_KEY = "recent-courses";
const MAX_COURSES = 5;

export interface RecentCourse {
    mnemonic: string;
    number: number;
    title: string;
}

function isRecentCourse(value: unknown): value is RecentCourse {
    const course = value as RecentCourse | null;
    return (
        typeof course?.mnemonic === "string" &&
        /^[A-Z]{1,5}$/.test(course.mnemonic) &&
        Number.isInteger(course.number) &&
        course.number >= 0 &&
        typeof course.title === "string"
    );
}

export function getRecentCourses(): RecentCourse[] {
    try {
        const saved: unknown = JSON.parse(
            localStorage.getItem(RECENT_COURSES_KEY) ?? "[]",
        );
        return Array.isArray(saved)
            ? saved.filter(isRecentCourse).slice(0, MAX_COURSES)
            : [];
    } catch {
        return [];
    }
}

export function rememberRecentCourse({
    mnemonic,
    number,
    title,
}: RecentCourse) {
    const others = getRecentCourses().filter(
        (course) => course.mnemonic !== mnemonic || course.number !== number,
    );
    try {
        localStorage.setItem(
            RECENT_COURSES_KEY,
            JSON.stringify(
                [{ mnemonic, number, title }, ...others].slice(0, MAX_COURSES),
            ),
        );
    } catch {
        return;
    }
}

export function forgetRecentCourses() {
    try {
        localStorage.removeItem(RECENT_COURSES_KEY);
    } catch {
        return;
    }
}
