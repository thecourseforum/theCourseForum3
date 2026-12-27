import { describe, it, expect, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import ReviewCard from "./ReviewCard.svelte";
import type { ReviewData } from "./ReviewCard.svelte";

const baseReview: ReviewData = {
    id: "rev-1",
    authorName: "Anonymous Student",
    semester: "Fall 2024",
    createdAt: "2024-12-15",
    text: "Great course overall. The professor explains concepts clearly.",
    instructor: 4,
    difficulty: 3,
    rating: 4,
    enjoyability: 5,
    recommendability: 4,
    amountHomework: 3,
    amountReading: 2,
    totalHours: 8,
    grade: "A",
    sumVotes: 12,
};

describe("ReviewCard", () => {
    it.each([280, 1100])(
        "wraps long reviews and keeps ratings next to their labels at %ipx",
        async (width) => {
            const text = "a".repeat(500);
            const { container } = await render(ReviewCard, {
                onVote: undefined,
                review: { ...baseReview, text },
                isOwned: true,
                onDelete: vi.fn(),
            });
            const card = container.querySelector("article")!;
            card.style.width = width + "px";
            const body = card.querySelector("p")!;
            expect(body.textContent?.trim()).toBe(text);
            expect(body.scrollWidth).toBeLessThanOrEqual(body.clientWidth);
            expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);

            const label = page
                .getByText("Instructor", { exact: true })
                .element();
            const value = label.nextElementSibling!;
            expect(value.textContent?.trim()).toBe("4.0");
            const gap =
                value.getBoundingClientRect().left -
                label.getBoundingClientRect().right;
            expect(gap).toBeGreaterThan(0);
            expect(gap).toBeLessThanOrEqual(8);

            if (width === 1100) {
                const row = label.parentElement!.parentElement!;
                const groups = Array.from(row.children, (el) =>
                    el.getBoundingClientRect(),
                );
                expect(groups).toHaveLength(5);
                const step = (row.clientWidth + 16) / 5;
                groups.forEach((group, index) => {
                    expect(group.top).toBe(groups[0].top);
                    expect(
                        Math.abs(group.left - groups[0].left - step * index),
                    ).toBeLessThan(1);
                });
                const divider = card
                    .querySelector("footer")!
                    .getBoundingClientRect();
                expect(divider.top - groups[0].bottom).toBe(16);
            }
        },
    );

    it("renders author name, semester, and body text", async () => {
        await render(ReviewCard, { onVote: undefined, review: baseReview });

        await expect
            .element(page.getByText("Anonymous Student"))
            .toBeInTheDocument();
        await expect.element(page.getByText("Fall 2024")).toBeInTheDocument();
        await expect
            .element(
                page.getByText(
                    "Great course overall. The professor explains concepts clearly.",
                ),
            )
            .toBeInTheDocument();
    });

    it("renders formatted date in footer", async () => {
        const screen = await render(ReviewCard, {
            onVote: undefined,
            review: baseReview,
        });

        // Date is formatted (e.g. "Dec 15, 2024") not raw ISO
        const timeEl = screen.container.querySelector("time");
        expect(timeEl).not.toBeNull();
        expect(timeEl!.getAttribute("datetime")).toBe("2024-12-15");
        // Should NOT contain raw ISO format
        expect(timeEl!.textContent).not.toBe("2024-12-15");
    });

    it("renders composite average badge when instructor+enjoyability+recommendability are present", async () => {
        await render(ReviewCard, { onVote: undefined, review: baseReview });

        // Average = (4 + 5 + 4) / 3 = 4.33
        await expect.element(page.getByText("4.33")).toBeInTheDocument();
        await expect.element(page.getByText("Average")).toBeInTheDocument();
    });

    it("renders exactly 5 category ratings in grid", async () => {
        await render(ReviewCard, { onVote: undefined, review: baseReview });

        // The 5 categories: Instructor, Enjoyability, Recommend, Difficulty, Hours/Week
        await expect.element(page.getByText("Instructor")).toBeInTheDocument();
        await expect
            .element(page.getByText("Enjoyability"))
            .toBeInTheDocument();
        await expect.element(page.getByText("Recommend")).toBeInTheDocument();
        await expect.element(page.getByText("Difficulty")).toBeInTheDocument();
        await expect.element(page.getByText("Hours/Week")).toBeInTheDocument();
    });

    it("does not show separate workload subcategory list", async () => {
        const screen = await render(ReviewCard, {
            onVote: undefined,
            review: baseReview,
        });

        // No separate "Homework:", "Reading:" items outside the grid
        const textContent = screen.container.textContent ?? "";
        expect(textContent).not.toContain("Homework:");
        expect(textContent).not.toContain("Reading:");
    });

    it("renders grade when present", async () => {
        await render(ReviewCard, { onVote: undefined, review: baseReview });

        await expect.element(page.getByText("Grade: A")).toBeInTheDocument();
    });

    it("does not render body text when review.text is null", async () => {
        const noTextReview: ReviewData = {
            id: "rev-2",
            authorName: "Anonymous Student",
            semester: "Spring 2024",
            createdAt: "2024-05-20",
            text: null,
            instructor: 3,
            difficulty: 4,
            rating: 3,
            sumVotes: 4,
        };

        const screen = await render(ReviewCard, {
            onVote: undefined,
            review: noTextReview,
        });

        // No <p> element for body text
        const paragraphs =
            screen.container.querySelectorAll("p.leading-relaxed");
        expect(paragraphs.length).toBe(0);
    });

    it("renders subject link when provided", async () => {
        await render(ReviewCard, {
            onVote: undefined,
            review: baseReview,
            subjectLink: {
                href: "/course/CS-1110",
                label: "CS 1110 - Intro to Computing",
            },
        });

        await expect
            .element(page.getByText("CS 1110 - Intro to Computing"))
            .toBeInTheDocument();

        const link = page.getByRole("link", {
            name: "CS 1110 - Intro to Computing",
        });
        await expect.element(link).toBeInTheDocument();
    });

    it("uses custom categoryLabels in club mode", async () => {
        const clubReview: ReviewData = {
            id: "rev-club",
            authorName: "Club Member",
            semester: "Fall 2024",
            createdAt: "2024-11-10",
            text: "Great club!",
            rating: 5,
            instructor: 4,
            difficulty: 3,
            sumVotes: 8,
        };

        await render(ReviewCard, {
            onVote: undefined,
            review: clubReview,
            categoryLabels: {
                instructor: "Leadership",
                difficulty: "Commitment",
            },
        });

        await expect.element(page.getByText("Leadership")).toBeInTheDocument();
        await expect.element(page.getByText("Commitment")).toBeInTheDocument();
    });

    it("shows delete button when isOwned and onDelete provided", async () => {
        const onDelete = vi.fn();

        await render(ReviewCard, {
            onVote: undefined,
            review: baseReview,
            isOwned: true,
            onDelete,
        });

        const deleteBtn = page.getByRole("button", {
            name: "Delete review",
        });
        await expect.element(deleteBtn).toBeInTheDocument();
    });

    it("does not show delete button when not owned", async () => {
        const screen = await render(ReviewCard, {
            onVote: undefined,
            review: baseReview,
            isOwned: false,
        });

        const deleteBtn = screen.container.querySelector(
            'button[aria-label="Delete review"]',
        );
        expect(deleteBtn).toBeNull();
    });

    it("renders vote buttons with correct sum and userVote=1 (personalized upvote)", async () => {
        await render(ReviewCard, {
            onVote: undefined,
            review: { ...baseReview, sumVotes: 13 },
            userVote: 1,
        });

        // Vote count displayed
        await expect.element(page.getByText("13")).toBeInTheDocument();

        // Upvote button should be pressed
        const upvoteBtn = page.getByRole("button", {
            name: "Upvote review",
        });
        await expect.element(upvoteBtn).toHaveAttribute("aria-pressed", "true");
    });

    it("has correct article aria-label", async () => {
        await render(ReviewCard, { onVote: undefined, review: baseReview });

        await expect
            .element(
                page.getByRole("article", {
                    name: "Review by Anonymous Student",
                }),
            )
            .toBeInTheDocument();
    });
});
