<script module lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import RatingBar from "./RatingBar.svelte";
    import type { ComponentProps } from "svelte";

    const { Story } = defineMeta({
        title: "ratings/RatingBar",
        component: RatingBar,
        tags: ["autodocs"],
    });

    type RatingBarProps = ComponentProps<typeof RatingBar>;
</script>

{#snippet template(args: RatingBarProps)}
    <div class="w-80 p-4">
        <RatingBar {...args} />
    </div>
{/snippet}

<Story
    name="InstructorRatingHigh"
    {template}
    args={{
        label: "Instructor",
        value: 4.6,
        max: 5,
        colorVariant: "success",
    }}
/>

<Story
    name="DifficultyMedium"
    {template}
    args={{
        label: "Difficulty",
        value: 3.2,
        max: 5,
        colorVariant: "warning",
    }}
/>

<Story
    name="WorkloadCompact"
    {template}
    args={{
        label: "Workload",
        value: 4.1,
        max: 5,
        colorVariant: "danger",
        compact: true,
    }}
/>

<Story
    name="EmptyValue"
    {template}
    args={{
        label: "Enjoyability",
        value: null,
        max: 5,
        colorVariant: "success",
    }}
/>

<Story
    name="TotalHoursNoBar"
    {template}
    args={{
        label: "Total Hours",
        value: 12.5,
        max: 40,
        colorVariant: "warning",
        showBar: false,
    }}
/>

<Story
    name="FullWidth"
    {template}
    args={{
        label: "Recommendability",
        value: 3.8,
        max: 5,
        colorVariant: "success",
    }}
/>
