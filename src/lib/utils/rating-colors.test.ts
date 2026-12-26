import { describe, it, expect } from "vitest";
import { getRatingColorClass, getRatingQuality } from "./rating-colors";

describe("getRatingQuality", () => {
    it("returns null for null input", () => {
        expect(getRatingQuality(null, "rating")).toBe(null);
        expect(getRatingQuality(null, "difficulty")).toBe(null);
        expect(getRatingQuality(null, "gpa")).toBe(null);
    });

    describe("rating scale", () => {
        it("returns success for >= 4.0", () => {
            expect(getRatingQuality(4.0, "rating")).toBe("success");
            expect(getRatingQuality(5.0, "rating")).toBe("success");
        });

        it("returns warning for >= 3.0 and < 4.0", () => {
            expect(getRatingQuality(3.0, "rating")).toBe("warning");
            expect(getRatingQuality(3.9, "rating")).toBe("warning");
        });

        it("returns danger for < 3.0", () => {
            expect(getRatingQuality(2.9, "rating")).toBe("danger");
            expect(getRatingQuality(1.0, "rating")).toBe("danger");
        });
    });

    describe("difficulty scale (lower is better)", () => {
        it("returns success for <= 2.5", () => {
            expect(getRatingQuality(2.5, "difficulty")).toBe("success");
            expect(getRatingQuality(1.0, "difficulty")).toBe("success");
        });

        it("returns warning for > 2.5 and <= 3.5", () => {
            expect(getRatingQuality(2.6, "difficulty")).toBe("warning");
            expect(getRatingQuality(3.5, "difficulty")).toBe("warning");
        });

        it("returns danger for > 3.5", () => {
            expect(getRatingQuality(3.6, "difficulty")).toBe("danger");
            expect(getRatingQuality(5.0, "difficulty")).toBe("danger");
        });
    });

    describe("gpa scale", () => {
        it("returns success for >= 3.7", () => {
            expect(getRatingQuality(3.7, "gpa")).toBe("success");
            expect(getRatingQuality(4.0, "gpa")).toBe("success");
        });

        it("returns warning for >= 3.4 and < 3.7", () => {
            expect(getRatingQuality(3.4, "gpa")).toBe("warning");
            expect(getRatingQuality(3.6, "gpa")).toBe("warning");
        });

        it("returns danger for < 3.4", () => {
            expect(getRatingQuality(3.3, "gpa")).toBe("danger");
            expect(getRatingQuality(2.0, "gpa")).toBe("danger");
        });
    });
});

describe("getRatingColorClass", () => {
    it("returns subtle color for null", () => {
        expect(getRatingColorClass(null, "rating")).toBe("text-fg-subtle");
    });

    it("returns success color for high rating", () => {
        expect(getRatingColorClass(4.5, "rating")).toBe("text-success");
    });

    it("returns warning color for medium rating", () => {
        expect(getRatingColorClass(3.5, "rating")).toBe("text-warning");
    });

    it("returns danger color for low rating", () => {
        expect(getRatingColorClass(2.0, "rating")).toBe("text-danger");
    });
});
