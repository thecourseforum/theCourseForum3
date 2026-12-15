<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import type { ComponentProps } from "svelte";
    import MyReviewsListItem from "./MyReviewsListItem.svelte";
    import type { MePersonalization } from "$lib/types/me";

    const { Story } = defineMeta({
        title: "reviews/MyReviewsListItem",
        component: MyReviewsListItem,
        tags: ["autodocs"],
    });

    type Props = ComponentProps<typeof MyReviewsListItem>;

    const authenticatedMe: MePersonalization = {
        isAuthenticated: true,
        user: {
            id: 1,
            firstName: "Alex",
            lastName: "Johnson",
            email: "aj@example.com",
        },
        votes: { "rev-101": 1 },
        ownedReviewIds: new Set(["rev-101", "rev-102", "rev-103", "rev-104"]),
    };

    const baseReview = {
        id: "rev-101",
        authorName: "Alex Johnson",
        semester: "Fall 2025",
        createdAt: "2025-12-15",
        text: "Great course with engaging lectures. The professor explains concepts clearly and is always available during office hours. Assignments are challenging but fair.",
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
</script>

{#snippet template(args: Props)}
    <div class="mx-auto max-w-2xl p-4">
        <MyReviewsListItem {...args} />
    </div>
{/snippet}

{#snippet confirmDeleteTemplate(args: Props)}
    <div class="mx-auto max-w-2xl p-4">
        <p class="mb-3 text-sm text-[var(--fg-muted)] italic">
            Click the Delete button on the card to see the confirmation overlay.
        </p>
        <MyReviewsListItem {...args} />
    </div>
{/snippet}

<Story
    name="Default"
    {template}
    args={{
        review: baseReview,
        subject: baseSubject,
        deleteUrl: "/api/reviews/rev-101/delete",
        csrfToken: "tok_abc123",
        returnUrl: "/my-reviews",
        me: authenticatedMe,
    }}
/>

<Story
    name="NoText"
    {template}
    args={{
        review: {
            ...baseReview,
            id: "rev-102",
            text: null,
        },
        subject: {
            href: "/courses/ECON-2010",
            label: "ECON 2010 - Intermediate Microeconomics",
        },
        deleteUrl: "/api/reviews/rev-102/delete",
        csrfToken: "tok_abc123",
        returnUrl: "/my-reviews",
        me: authenticatedMe,
    }}
/>

<Story
    name="WithGrade"
    {template}
    args={{
        review: {
            ...baseReview,
            id: "rev-103",
            grade: "A-",
            text: "Solid course. Would recommend to anyone in the major.",
        },
        subject: {
            href: "/courses/MATH-3354",
            label: "MATH 3354 - Survey of Algebra",
        },
        deleteUrl: "/api/reviews/rev-103/delete",
        csrfToken: "tok_abc123",
        returnUrl: "/my-reviews",
        me: authenticatedMe,
    }}
/>

<Story
    name="ClubReview"
    {template}
    args={{
        review: {
            ...baseReview,
            id: "rev-104",
            isClub: true,
            text: "Amazing community and well-organized meetings. Leadership is responsive and the events are well planned.",
            instructor: 4,
            difficulty: 2,
        },
        subject: { href: "/clubs/hoos-hacking", label: "Hoos Hacking" },
        deleteUrl: "/api/reviews/rev-104/delete",
        csrfToken: "tok_abc123",
        returnUrl: "/my-reviews",
        me: authenticatedMe,
    }}
/>

<Story
    name="ConfirmDelete"
    template={confirmDeleteTemplate}
    args={{
        review: baseReview,
        subject: baseSubject,
        deleteUrl: "/api/reviews/rev-101/delete",
        csrfToken: "tok_abc123",
        returnUrl: "/my-reviews",
        me: authenticatedMe,
    }}
/>
