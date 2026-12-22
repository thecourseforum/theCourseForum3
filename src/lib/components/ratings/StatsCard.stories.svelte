<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import StatsCard from "./StatsCard.svelte";

    const { Story } = defineMeta({
        title: "ratings/StatsCard",
        component: StatsCard,
        tags: ["autodocs"],
    });
</script>

<Story
    name="RatingExcellent"
    args={{
        value: 4.5,
        label: "Instructor Rating",
        format: "decimal1",
        colorScale: "rating",
    }}
/>

<Story
    name="RatingAverage"
    args={{
        value: 3.2,
        label: "Instructor Rating",
        format: "decimal1",
        colorScale: "rating",
    }}
/>

<Story
    name="DifficultyLow"
    args={{
        value: 2.1,
        label: "Difficulty",
        format: "decimal1",
        colorScale: "difficulty",
    }}
/>

<Story
    name="DifficultyHigh"
    args={{
        value: 4.2,
        label: "Difficulty",
        format: "decimal1",
        colorScale: "difficulty",
    }}
/>

<Story
    name="GpaHigh"
    args={{
        value: 3.85,
        label: "Average GPA",
        format: "decimal2",
        colorScale: "gpa",
    }}
/>

<Story
    name="GpaLow"
    args={{
        value: 3.1,
        label: "Average GPA",
        format: "decimal2",
        colorScale: "gpa",
    }}
/>

<Story
    name="EmptyState"
    args={{
        value: null,
        label: "Instructor Rating",
        format: "decimal1",
        colorScale: "rating",
    }}
/>

<Story name="SmallScreen">
    <div class="max-w-[160px]">
        <StatsCard
            value={4.1}
            label="Rating"
            format="decimal1"
            colorScale="rating"
        />
    </div>
</Story>
