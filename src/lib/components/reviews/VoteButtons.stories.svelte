<script module lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import type { ComponentProps } from "svelte";
    import VoteButtons from "./VoteButtons.svelte";

    const { Story } = defineMeta({
        title: "reviews/VoteButtons",
        component: VoteButtons,
        tags: ["autodocs"],
    });

    type Props = ComponentProps<typeof VoteButtons>;
</script>

{#snippet template(args: Props)}
    <VoteButtons {...args} />
{/snippet}

<Story
    name="Neutral"
    {template}
    args={{ reviewId: "r1", sumVotes: 3, userVote: 0 }}
/>

<Story
    name="Upvoted"
    {template}
    args={{ reviewId: "r2", sumVotes: 5, userVote: 1 }}
/>

<Story
    name="Downvoted"
    {template}
    args={{ reviewId: "r3", sumVotes: -2, userVote: -1 }}
/>

<Story
    name="ZeroVotes"
    {template}
    args={{ reviewId: "r4", sumVotes: 0, userVote: 0 }}
/>

<Story
    name="HighVoteCount"
    {template}
    args={{ reviewId: "r5", sumVotes: 142, userVote: 0 }}
/>

<Story
    name="Disabled"
    {template}
    args={{ reviewId: "r6", sumVotes: 7, userVote: 0, onVote: undefined }}
/>
