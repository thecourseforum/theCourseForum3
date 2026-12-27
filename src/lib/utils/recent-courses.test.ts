import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
    RECENT_COURSES_KEY,
    forgetRecentCourses,
    getRecentCourses,
    rememberRecentCourse,
} from "./recent-courses";

const course = (number: number) => ({
    mnemonic: "CS",
    number,
    title: `Course ${number}`,
});

describe("recent courses", () => {
    const saved = new Map<string, string>();

    beforeEach(() => {
        saved.clear();
        vi.stubGlobal("localStorage", {
            getItem: (key: string) => saved.get(key) ?? null,
            setItem: (key: string, value: string) => saved.set(key, value),
            removeItem: (key: string) => saved.delete(key),
        });
    });

    afterEach(() => vi.unstubAllGlobals());

    it("keeps the last five, newest first", () => {
        for (const number of [1, 2, 3, 4, 5, 6]) {
            rememberRecentCourse(course(number));
        }
        expect(getRecentCourses().map((c) => c.number)).toEqual([
            6, 5, 4, 3, 2,
        ]);
    });

    it("moves a course seen again to the top", () => {
        rememberRecentCourse(course(1));
        rememberRecentCourse(course(2));
        rememberRecentCourse({ ...course(1), title: "Renamed" });
        expect(getRecentCourses()).toEqual([
            { ...course(1), title: "Renamed" },
            course(2),
        ]);
    });

    it("saves only what it shows", () => {
        rememberRecentCourse({ ...course(1), id: 7 } as never);
        expect(getRecentCourses()).toEqual([course(1)]);
    });

    it("skips saved entries that aren't courses", () => {
        saved.set(
            RECENT_COURSES_KEY,
            JSON.stringify([
                null,
                "CS 1110",
                { ...course(1), mnemonic: "//evil.example" },
                { ...course(1), number: "1/../../x" },
                { mnemonic: "CS", number: 1 },
                course(2),
            ]),
        );
        expect(getRecentCourses()).toEqual([course(2)]);
    });

    it.each(["not json", "{}", "null"])("ignores saved data %j", (value) => {
        saved.set(RECENT_COURSES_KEY, value);
        expect(getRecentCourses()).toEqual([]);
        rememberRecentCourse(course(1));
        expect(getRecentCourses()).toEqual([course(1)]);
    });

    it("forgets every course", () => {
        rememberRecentCourse(course(1));
        forgetRecentCourses();
        expect(saved.size).toBe(0);
    });

    it("does nothing when browser storage is unavailable", () => {
        vi.stubGlobal("localStorage", undefined);
        expect(() => rememberRecentCourse(course(1))).not.toThrow();
        expect(() => forgetRecentCourses()).not.toThrow();
        expect(getRecentCourses()).toEqual([]);
    });
});
