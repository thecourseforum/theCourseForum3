import { describe, it, expect } from "vitest";
import { reviewSnippet } from "./snippet";

describe("reviewSnippet", () => {
    it("leaves text of up to 120 characters unchanged", () => {
        const text = "a".repeat(60) + " " + "b".repeat(59);
        expect(reviewSnippet(text)).toBe(text);
    });

    it("collapses line breaks and repeated spaces", () => {
        expect(reviewSnippet("  Great\n\nclass,   easy A ")).toBe(
            "Great class, easy A",
        );
    });

    it("cuts long text at a word boundary and adds an ellipsis", () => {
        expect(reviewSnippet("word ".repeat(40))).toBe(
            "word ".repeat(23) + "word…",
        );
    });

    it("keeps a last word that fits exactly with the ellipsis", () => {
        const fits = "a".repeat(100) + " " + "b".repeat(18);
        expect(reviewSnippet(fits + " more")).toBe(fits + "…");
    });

    it("cuts inside a single word that is too long", () => {
        const snippet = reviewSnippet("a".repeat(200));
        expect(snippet).toBe("a".repeat(119) + "…");
    });
});
