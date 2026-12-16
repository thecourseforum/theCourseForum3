import { describe, it, expect } from "vitest";
import {
    courseTag,
    instructorTag,
    courseInstructorTag,
    subdeptTag,
    deptTag,
    schoolTag,
    userReviewsTag,
    searchTag,
    browseTag,
    globalTag,
    tagsForReviewWrite,
    tagsForGradeImport,
    tagsForCourseDataImport,
} from "./tags";

describe("atomic tag constructors", () => {
    it("courseTag produces 'course:<id>'", () => {
        expect(courseTag(123)).toBe("course:123");
        expect(courseTag("456")).toBe("course:456");
    });

    it("instructorTag produces 'instructor:<id>'", () => {
        expect(instructorTag(45)).toBe("instructor:45");
        expect(instructorTag("99")).toBe("instructor:99");
    });

    it("courseInstructorTag produces 'course-instructor:<courseId>:<instructorId>'", () => {
        expect(courseInstructorTag(123, 45)).toBe("course-instructor:123:45");
        expect(courseInstructorTag("200", "10")).toBe(
            "course-instructor:200:10",
        );
    });

    it("subdeptTag uppercases the mnemonic", () => {
        expect(subdeptTag("cs")).toBe("subdept:CS");
        expect(subdeptTag("CS")).toBe("subdept:CS");
        expect(subdeptTag("apma")).toBe("subdept:APMA");
    });

    it("deptTag produces 'dept:<id>'", () => {
        expect(deptTag(7)).toBe("dept:7");
        expect(deptTag("12")).toBe("dept:12");
    });

    it("schoolTag produces 'school:<id>'", () => {
        expect(schoolTag(2)).toBe("school:2");
        expect(schoolTag("5")).toBe("school:5");
    });

    it("userReviewsTag produces 'user-reviews:<userId>'", () => {
        expect(userReviewsTag("abc123")).toBe("user-reviews:abc123");
        expect(userReviewsTag("user-xyz")).toBe("user-reviews:user-xyz");
    });

    it("searchTag produces 'search'", () => {
        expect(searchTag()).toBe("search");
    });

    it("browseTag produces 'browse'", () => {
        expect(browseTag()).toBe("browse");
    });

    it("globalTag produces 'global'", () => {
        expect(globalTag()).toBe("global");
    });
});

describe("tagsForReviewWrite", () => {
    it("returns the exact eviction set for a review write context", () => {
        const ctx = {
            courseId: 101,
            instructorId: 42,
            subdeptMnemonic: "CS",
            deptId: 7,
            userId: "user-abc",
        };

        const tags = tagsForReviewWrite(ctx);

        expect(tags).toEqual([
            "course:101",
            "instructor:42",
            "course-instructor:101:42",
            "subdept:CS",
            "dept:7",
            "user-reviews:user-abc",
            "search",
            "browse",
        ]);
    });

    it("leaves out the user-reviews tag when the review has no author", () => {
        const tags = tagsForReviewWrite({
            courseId: 101,
            instructorId: 42,
            subdeptMnemonic: "CS",
            deptId: 7,
            userId: null,
        });

        expect(tags).toEqual([
            "course:101",
            "instructor:42",
            "course-instructor:101:42",
            "subdept:CS",
            "dept:7",
            "search",
            "browse",
        ]);
    });

    it("uppercases subdeptMnemonic even when passed lowercase", () => {
        const ctx = {
            courseId: 200,
            instructorId: 5,
            subdeptMnemonic: "math",
            deptId: 3,
            userId: "u1",
        };

        const tags = tagsForReviewWrite(ctx);
        expect(tags).toContain("subdept:MATH");
    });

    it("works with string IDs", () => {
        const ctx = {
            courseId: "55",
            instructorId: "12",
            subdeptMnemonic: "APMA",
            deptId: "9",
            userId: "user-z",
        };

        const tags = tagsForReviewWrite(ctx);
        expect(tags).toEqual([
            "course:55",
            "instructor:12",
            "course-instructor:55:12",
            "subdept:APMA",
            "dept:9",
            "user-reviews:user-z",
            "search",
            "browse",
        ]);
    });
});

describe("tagsForGradeImport", () => {
    it("returns [globalTag]", () => {
        expect(tagsForGradeImport()).toEqual(["global"]);
    });
});

describe("tagsForCourseDataImport", () => {
    it("returns [globalTag]", () => {
        expect(tagsForCourseDataImport()).toEqual(["global"]);
    });
});
