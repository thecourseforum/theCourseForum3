<script module lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import type { ComponentProps } from "svelte";
    import ReviewCard from "./ReviewCard.svelte";
    import type { ReviewData } from "./ReviewCard.svelte";

    const { Story } = defineMeta({
        title: "reviews/ReviewCard",
        component: ReviewCard,
        tags: ["autodocs"],
    });

    type Props = ComponentProps<typeof ReviewCard>;

    const baseReview: ReviewData = {
        id: "rev-1",
        authorName: "Anonymous Student",
        semester: "Fall 2024",
        createdAt: "2024-12-15",
        text: "Great course overall. The professor explains concepts clearly and the workload is manageable. Exams are fair and the grading curve is generous. Would definitely recommend to others.",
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

    const clubReview: ReviewData = {
        id: "rev-4",
        authorName: "Club Member",
        semester: "Fall 2024",
        createdAt: "2024-11-10",
        text: "Really fun club to be part of. Meetings are well organized and leadership is great. Highly recommend joining if you have the time.",
        rating: 5,
        enjoyability: 5,
        recommendability: 5,
        amountGroup: 4,
        totalHours: 5,
        sumVotes: 8,
    };
</script>

{#snippet template(args: Props)}
    <div class="max-w-2xl">
        <ReviewCard {...args} />
    </div>
{/snippet}

<Story
    name="Default"
    {template}
    args={{
        review: baseReview,
        userVote: 0,
        isOwned: false,
    }}
/>

<Story
    name="NoText"
    {template}
    args={{
        review: noTextReview,
        userVote: 0,
        isOwned: false,
    }}
/>

<Story
    name="WithSubjectLink"
    {template}
    args={{
        review: baseReview,
        subjectLink: {
            href: "/course/CS-1110",
            label: "CS 1110 - Introduction to Computing",
        },
        userVote: 0,
        isOwned: false,
    }}
/>

<Story
    name="ClubMode"
    {template}
    args={{
        review: clubReview,
        categoryLabels: { instructor: "Leadership", difficulty: "Commitment" },
        userVote: 0,
        isOwned: false,
    }}
/>

<Story
    name="OwnedWithDeleteButton"
    {template}
    args={{
        review: baseReview,
        isOwned: true,
        userVote: 1,
        onVote: (id: string, action: string) => console.log("vote", id, action),
        onDelete: (id: string) => console.log("delete", id),
    }}
/>

<Story
    name="VotedUp"
    {template}
    args={{
        review: { ...baseReview, id: "rev-voted", sumVotes: 13 },
        userVote: 1,
        isOwned: false,
    }}
/>
