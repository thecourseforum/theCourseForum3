<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import MyReviewsPage from "./MyReviewsPage.svelte";
    import type { UserReview } from "./MyReviewsPage.svelte";
    import type { MePersonalization } from "$lib/types/me";

    const { Story } = defineMeta({
        title: "account/MyReviewsPage",
        component: MyReviewsPage,
        tags: ["autodocs"],
    });

    const authenticatedMe: MePersonalization = {
        isAuthenticated: true,
        user: {
            id: 1,
            firstName: "Jane",
            lastName: "Doe",
            email: "jane@example.edu",
            graduationYear: "2025",
        },
        votes: { r1: 1, r3: -1 },
        ownedReviewIds: new Set(["r1", "r2", "r3", "r4", "r5"]),
    };

    function makeReview(
        id: string,
        overrides: Partial<UserReview> = {},
    ): UserReview {
        return {
            id,
            authorName: "Jane Doe",
            semester: "Fall 2024",
            createdAt: "2024-11-15",
            text: "Great course with engaging lectures and fair assessments. The professor was very approachable during office hours.",
            rating: 4,
            difficulty: 3,
            enjoyability: 5,
            instructor: 4,
            recommendability: 4,
            sumVotes: 7,
            subjectHref: `/courses/CS-1110`,
            subjectLabel: "CS 1110 - Intro to Computing",
            ...overrides,
        };
    }

    const multipleReviews: UserReview[] = [
        makeReview("r1", {
            subjectLabel: "CS 2150 - Program & Data",
            rating: 5,
            difficulty: 4,
            sumVotes: 12,
        }),
        makeReview("r2", {
            semester: "Spring 2024",
            subjectLabel: "ECON 2010 - Microeconomics",
            rating: 3,
            difficulty: 2,
            text: "Straightforward material but the exams were tricky.",
            sumVotes: 3,
        }),
        makeReview("r3", {
            semester: "Fall 2023",
            subjectLabel: "MATH 3351 - Linear Algebra",
            rating: 4,
            difficulty: 5,
            text: null,
            sumVotes: 0,
        }),
    ];

    const singleReview: UserReview[] = [
        makeReview("r4", {
            subjectLabel: "ENGR 1624 - Intro to Engineering",
            rating: 4,
            difficulty: 2,
            sumVotes: 1,
        }),
    ];

    const manyReviews: UserReview[] = Array.from({ length: 10 }, (_, i) =>
        makeReview(`r${i + 10}`, {
            subjectLabel: `DEPT ${1000 + i} - Course ${i + 1}`,
            rating: Math.round(Math.random() * 2 + 3),
            difficulty: Math.round(Math.random() * 3 + 1),
            sumVotes: Math.floor(Math.random() * 20),
            semester: i % 2 === 0 ? "Fall 2024" : "Spring 2024",
        }),
    );

    const manyPagesMe: MePersonalization = {
        ...authenticatedMe,
        ownedReviewIds: new Set(manyReviews.map((r) => r.id)),
    };
</script>

<Story
    name="WithMultipleReviews"
    args={{
        totalReviewsWritten: 3,
        totalReviewUpvotes: 15,
        averageReviewRating: 4.0,
        reviews: { items: multipleReviews, currentPage: 1, totalPages: 1 },
        mode: "courses",
        me: authenticatedMe,
    }}
>
    {#snippet template(args: Record<string, unknown>)}
        <MyReviewsPage {...args} />
    {/snippet}
</Story>

<Story
    name="EmptyState"
    args={{
        totalReviewsWritten: 0,
        totalReviewUpvotes: 0,
        averageReviewRating: null,
        reviews: { items: [], currentPage: 1, totalPages: 1 },
        mode: "courses",
        me: authenticatedMe,
    }}
>
    {#snippet template(args: Record<string, unknown>)}
        <MyReviewsPage {...args} />
    {/snippet}
</Story>

<Story
    name="SingleReview"
    args={{
        totalReviewsWritten: 1,
        totalReviewUpvotes: 1,
        averageReviewRating: 4.0,
        reviews: { items: singleReview, currentPage: 1, totalPages: 1 },
        mode: "courses",
        me: { ...authenticatedMe, ownedReviewIds: new Set(["r4"]) },
    }}
>
    {#snippet template(args: Record<string, unknown>)}
        <MyReviewsPage {...args} />
    {/snippet}
</Story>

<Story
    name="ManyPagesPaginated"
    args={{
        totalReviewsWritten: 47,
        totalReviewUpvotes: 89,
        averageReviewRating: 3.8,
        reviews: { items: manyReviews, currentPage: 3, totalPages: 5 },
        mode: "courses",
        me: manyPagesMe,
    }}
>
    {#snippet template(args: Record<string, unknown>)}
        <MyReviewsPage {...args} />
    {/snippet}
</Story>

<Story
    name="DeletingReview"
    args={{
        totalReviewsWritten: 3,
        totalReviewUpvotes: 15,
        averageReviewRating: 4.0,
        reviews: { items: multipleReviews, currentPage: 1, totalPages: 1 },
        mode: "courses",
        me: authenticatedMe,
        onDelete: (id: string) => alert(`Delete review: ${id}`),
    }}
>
    {#snippet template(args: Record<string, unknown>)}
        <MyReviewsPage {...args} />
    {/snippet}
</Story>
