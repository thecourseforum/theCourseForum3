<script module lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import ReviewStatCard from "./ReviewStatCard.svelte";
    import type { ComponentProps } from "svelte";

    const { Story } = defineMeta({
        title: "account/ReviewStatCard",
        component: ReviewStatCard,
        tags: ["autodocs"],
    });

    type Args = ComponentProps<typeof ReviewStatCard>;
</script>

<Story name="TotalReviews" args={{ label: "Total Reviews", value: 42 }}>
    {#snippet template(args: Args, _context: unknown)}
        <ReviewStatCard {...args} />
    {/snippet}
</Story>

<Story name="UpvotesReceived" args={{ label: "Upvotes Received", value: 128 }}>
    {#snippet template(args: Args, _context: unknown)}
        <ReviewStatCard {...args} />
    {/snippet}
</Story>

<Story name="AverageRating" args={{ label: "Average Rating", value: "4.2" }}>
    {#snippet template(args: Args, _context: unknown)}
        <ReviewStatCard {...args} />
    {/snippet}
</Story>

<Story name="NoDataDash" args={{ label: "Average Rating", value: "—" }}>
    {#snippet template(args: Args, _context: unknown)}
        <ReviewStatCard {...args} />
    {/snippet}
</Story>
