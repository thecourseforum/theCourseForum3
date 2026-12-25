import { describe, it, expect } from "vitest";
import { render } from "vitest-browser-svelte";
import { page } from "vitest/browser";
import MyReviewsListItem from "./MyReviewsListItem.svelte";
import type { MePersonalization } from "$lib/types/me";
import { ANONYMOUS_ME } from "$lib/types/me";

const baseReview = {
    id: "rev-101",
    authorName: "Alex Johnson",
    semester: "Fall 2025",
    createdAt: "2025-12-15",
    text: "Great course with engaging lectures.",
    instructor: 5,
    difficulty: 3,
    rating: 4,
    enjoyability: 4,
    recommendability: 5,
    amountHomework: 3,
    amountReading: 2,
    amountWriting: 1,
    amountGroup: 2,
    totalHours: 8,
    sumVotes: 12,
};

const baseSubject = {
    href: "/courses/CS-2150",
    label: "CS 2150 - Program & Data Representation",
};

const authenticatedMe: MePersonalization = {
    isAuthenticated: true,
    user: {
        id: 1,
        firstName: "Alex",
        lastName: "Johnson",
        email: "aj@example.com",
    },
    votes: { "rev-101": 1 },
    ownedReviewIds: new Set(["rev-101"]),
};

const baseProps = {
    review: baseReview,
    subject: baseSubject,
    deleteUrl: "?/delete&reviewId=rev-101",
    csrfToken: "tok_abc123",
    returnUrl: "/my-reviews",
};

describe("MyReviewsListItem", () => {
    it("renders review content with subject link", async () => {
        await render(MyReviewsListItem, {
            ...baseProps,
            me: authenticatedMe,
        });

        await expect
            .element(page.getByText("Great course with engaging lectures."))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("CS 2150 - Program & Data Representation"))
            .toBeInTheDocument();
        await expect
            .element(page.getByText("Alex Johnson"))
            .toBeInTheDocument();
        await expect.element(page.getByText("Fall 2025")).toBeInTheDocument();
    });

    it("shows delete button when review is owned", async () => {
        await render(MyReviewsListItem, {
            ...baseProps,
            me: authenticatedMe,
        });

        await expect
            .element(page.getByRole("button", { name: "Delete review" }))
            .toBeInTheDocument();
    });

    it("hides delete button in anonymous mode (not owned)", async () => {
        const screen = await render(MyReviewsListItem, {
            ...baseProps,
            me: ANONYMOUS_ME,
        });

        const deleteBtn = screen.container.querySelector(
            'button[aria-label="Delete review"]',
        );
        expect(deleteBtn).toBeNull();
    });

    it("shows confirmation overlay when delete is clicked", async () => {
        await render(MyReviewsListItem, {
            ...baseProps,
            me: authenticatedMe,
        });

        // Click the delete button on the card
        await page.getByRole("button", { name: "Delete review" }).click();

        // Confirmation overlay should appear
        await expect
            .element(
                page.getByRole("alertdialog", {
                    name: "Confirm review deletion",
                }),
            )
            .toBeInTheDocument();
        await expect
            .element(
                page.getByText("Delete this review? This cannot be undone."),
            )
            .toBeInTheDocument();
    });

    it("hides confirmation overlay when cancel is clicked", async () => {
        const screen = await render(MyReviewsListItem, {
            ...baseProps,
            me: authenticatedMe,
        });

        // Open confirmation
        await page.getByRole("button", { name: "Delete review" }).click();
        await expect
            .element(
                page.getByRole("alertdialog", {
                    name: "Confirm review deletion",
                }),
            )
            .toBeInTheDocument();

        // Click cancel
        await page.getByRole("button", { name: "Cancel" }).click();

        // Overlay should disappear
        const alertDialog = screen.container.querySelector(
            '[role="alertdialog"]',
        );
        expect(alertDialog).toBeNull();
    });

    it("uses club category labels when isClub is true", async () => {
        await render(MyReviewsListItem, {
            ...baseProps,
            review: { ...baseReview, isClub: true, difficulty: 2 },
            me: authenticatedMe,
        });

        await expect.element(page.getByText("Leadership")).toBeInTheDocument();
        await expect
            .element(page.getByText("Time Commitment"))
            .toBeInTheDocument();
    });
});
