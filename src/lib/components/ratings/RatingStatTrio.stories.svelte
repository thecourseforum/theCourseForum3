<script module lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import type { ComponentProps } from "svelte";
    import RatingStatTrio from "./RatingStatTrio.svelte";

    const { Story } = defineMeta({
        title: "ratings/RatingStatTrio",
        component: RatingStatTrio,
        tags: ["autodocs"],
    });

    type Props = ComponentProps<typeof RatingStatTrio>;
</script>

{#snippet template(args: Props)}
    <RatingStatTrio {...args} />
{/snippet}

<Story
    name="AllValuesExcellent"
    {template}
    args={{
        rating: 4.5,
        difficulty: 2.0,
        gpa: 3.85,
    }}
/>

<Story
    name="MixedValues"
    {template}
    args={{
        rating: 3.2,
        difficulty: 3.8,
        gpa: 3.1,
    }}
/>

<Story
    name="AllEmpty"
    {template}
    args={{
        rating: null,
        difficulty: null,
        gpa: null,
    }}
/>

<Story
    name="PartiallyMissing"
    {template}
    args={{
        rating: 4.1,
        difficulty: null,
        gpa: 3.6,
    }}
/>

<Story
    name="DifficultyHigh_RatingLow"
    {template}
    args={{
        rating: 2.3,
        difficulty: 4.5,
        gpa: 2.8,
    }}
/>
