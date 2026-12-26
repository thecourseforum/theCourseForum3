import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import CourseCard from "./CourseCard.svelte";

describe("CourseCard", () => {
    it("renders course code, title, semester, and description", async () => {
        await render(CourseCard, {
            mnemonic: "CS",
            number: "3240",
            title: "Advanced Software Development",
            semesterLastTaught: "Fall 2025",
            description:
                "Analyzes modern software engineering practice for multi-person projects.",
            averageRating: 3.8,
            averageDifficulty: 3.2,
            averageGpa: 3.45,
            href: "/courses/cs-3240",
        });

        await expect.element(page.getByText("CS 3240")).toBeInTheDocument();
        await expect
            .element(page.getByText("Advanced Software Development"))
            .toBeInTheDocument();
        await expect.element(page.getByText("Fall 2025")).toBeInTheDocument();
        await expect
            .element(
                page.getByText(
                    "Analyzes modern software engineering practice for multi-person projects.",
                ),
            )
            .toBeInTheDocument();
    });

    it("renders as a link with correct href and aria-label", async () => {
        const screen = await render(CourseCard, {
            mnemonic: "ECON",
            number: "2010",
            title: "Principles of Microeconomics",
            semesterLastTaught: "Spring 2025",
            description: null,
            averageRating: 4.1,
            averageDifficulty: 2.8,
            averageGpa: 3.52,
            href: "/courses/econ-2010",
        });

        const link = screen.container.querySelector("a");
        expect(link).not.toBeNull();
        expect(link!.getAttribute("href")).toBe("/courses/econ-2010");
        expect(link!.getAttribute("aria-label")).toBe(
            "ECON 2010 — Principles of Microeconomics",
        );
    });

    it("hides description paragraph when description is null", async () => {
        const screen = await render(CourseCard, {
            mnemonic: "ECON",
            number: "2010",
            title: "Principles of Microeconomics",
            semesterLastTaught: "Spring 2025",
            description: null,
            averageRating: 4.1,
            averageDifficulty: 2.8,
            averageGpa: 3.52,
            href: "/courses/econ-2010",
        });

        const paragraphs = screen.container.querySelectorAll("p");
        expect(paragraphs.length).toBe(0);
    });

    it("hides semester when semesterLastTaught is null", async () => {
        const screen = await render(CourseCard, {
            mnemonic: "ENGR",
            number: "1020",
            title: "Introduction to Engineering",
            semesterLastTaught: null,
            description: "An introduction to engineering disciplines.",
            averageRating: 3.5,
            averageDifficulty: 3.0,
            averageGpa: 3.6,
            href: "/courses/engr-1020",
        });

        // Course code should be present but no semester text
        await expect.element(page.getByText("ENGR 1020")).toBeInTheDocument();
        // The semester span (text-xs text-fg-muted) should not exist
        const semesterSpans = screen.container.querySelectorAll("span.text-xs");
        expect(semesterSpans.length).toBe(0);
    });

    it("displays rating stat trio values when ratings are provided", async () => {
        await render(CourseCard, {
            mnemonic: "CS",
            number: "2150",
            title: "Program and Data Representation",
            semesterLastTaught: "Fall 2025",
            description: null,
            averageRating: 4.6,
            averageDifficulty: 2.1,
            averageGpa: 3.85,
            href: "/courses/cs-2150",
        });

        await expect.element(page.getByText("4.6")).toBeInTheDocument();
        await expect.element(page.getByText("2.1")).toBeInTheDocument();
        await expect.element(page.getByText("3.85")).toBeInTheDocument();
    });

    it("displays em-dashes when all ratings are null", async () => {
        await render(CourseCard, {
            mnemonic: "PHYS",
            number: "3995",
            title: "Independent Research in Physics",
            semesterLastTaught: "Spring 2025",
            description: null,
            averageRating: null,
            averageDifficulty: null,
            averageGpa: null,
            href: "/courses/phys-3995",
        });

        // RatingStatTrio renders em-dashes for null values
        const dashes = page.getByText("—");
        await expect.element(dashes.first()).toBeInTheDocument();
    });
});
