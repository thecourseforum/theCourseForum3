<script module lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import type { ComponentProps } from "svelte";
    import RatingStat from "./RatingStat.svelte";

    const { Story } = defineMeta({
        title: "ratings/RatingStat",
        component: RatingStat,
        tags: ["autodocs"],
    });

    type Props = ComponentProps<typeof RatingStat>;
</script>

{#snippet template(args: Props)}
    <RatingStat {...args} />
{/snippet}

<Story
    name="RatingExcellent"
    {template}
    args={{
        value: 4.5,
        label: "Rating",
        format: "decimal1",
        colorScale: "rating",
        size: "md",
    }}
/>

<Story
    name="RatingAverage"
    {template}
    args={{
        value: 3.2,
        label: "Rating",
        format: "decimal1",
        colorScale: "rating",
        size: "md",
    }}
/>

<Story
    name="RatingPoor"
    {template}
    args={{
        value: 2.1,
        label: "Rating",
        format: "decimal1",
        colorScale: "rating",
        size: "md",
    }}
/>

<Story
    name="DifficultyEasy"
    {template}
    args={{
        value: 2.0,
        label: "Difficulty",
        format: "decimal1",
        colorScale: "difficulty",
        size: "md",
    }}
/>

<Story
    name="DifficultyHard"
    {template}
    args={{
        value: 4.2,
        label: "Difficulty",
        format: "decimal1",
        colorScale: "difficulty",
        size: "md",
    }}
/>

<Story
    name="GpaHigh"
    {template}
    args={{
        value: 3.85,
        label: "GPA",
        format: "decimal2",
        colorScale: "gpa",
        size: "md",
    }}
/>

<Story
    name="GpaLow"
    {template}
    args={{
        value: 2.95,
        label: "GPA",
        format: "decimal2",
        colorScale: "gpa",
        size: "md",
    }}
/>

<Story
    name="EmptyPlaceholder"
    {template}
    args={{
        value: null,
        label: "Rating",
        format: "decimal1",
        colorScale: "rating",
        size: "md",
    }}
/>
