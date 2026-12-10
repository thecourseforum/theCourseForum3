<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import RatingsPanel from "./RatingsPanel.svelte";
    import type { ComponentProps } from "svelte";

    const { Story } = defineMeta({
        title: "ratings/RatingsPanel",
        component: RatingsPanel,
        tags: ["autodocs"],
    });

    type RatingsPanelProps = ComponentProps<typeof RatingsPanel>;
</script>

{#snippet template(args: RatingsPanelProps)}
    <div
        class="max-w-md rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6"
    >
        <RatingsPanel {...args} />
    </div>
{/snippet}

<Story
    name="FullDataAllRatings"
    {template}
    args={{
        instructor: 4.5,
        enjoyability: 4.2,
        difficulty: 3.1,
        recommendability: 4.7,
        amountReading: 3.8,
        amountWriting: 2.1,
        amountGroup: 1.5,
        amountHomework: 3.4,
        totalHours: 12.5,
    }}
/>

<Story
    name="OnlyCoreRatings"
    {template}
    args={{
        instructor: 3.9,
        enjoyability: 3.5,
        difficulty: 2.8,
        recommendability: 4.0,
        amountReading: null,
        amountWriting: null,
        amountGroup: null,
        amountHomework: null,
        totalHours: null,
    }}
/>

<Story
    name="AllEmpty"
    {template}
    args={{
        instructor: null,
        enjoyability: null,
        difficulty: null,
        recommendability: null,
        amountReading: null,
        amountWriting: null,
        amountGroup: null,
        amountHomework: null,
        totalHours: null,
    }}
/>

<Story
    name="HighDifficulty"
    {template}
    args={{
        instructor: 2.8,
        enjoyability: 2.3,
        difficulty: 4.6,
        recommendability: 2.5,
        amountReading: 4.2,
        amountWriting: 4.5,
        amountGroup: 3.8,
        amountHomework: 4.8,
        totalHours: 25.0,
    }}
/>

<Story
    name="MobileView"
    {template}
    args={{
        instructor: 4.1,
        enjoyability: 3.7,
        difficulty: 3.3,
        recommendability: 3.9,
        amountReading: 2.5,
        amountWriting: 1.8,
        amountGroup: 2.0,
        amountHomework: 3.0,
        totalHours: 8.0,
    }}
/>
