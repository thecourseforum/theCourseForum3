<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import StatsCardTrio from "./StatsCardTrio.svelte";

    const { Story } = defineMeta({
        title: "ratings/StatsCardTrio",
        component: StatsCardTrio,
        tags: ["autodocs"],
    });
</script>

<Story
    name="AllExcellent"
    args={{
        rating: 4.7,
        difficulty: 2.1,
        gpa: 3.85,
    }}
/>

<Story
    name="MixedQuality"
    args={{
        rating: 3.2,
        difficulty: 4.3,
        gpa: 3.1,
    }}
/>

<Story
    name="AllEmpty"
    args={{
        rating: null,
        difficulty: null,
        gpa: null,
    }}
/>

<Story
    name="PartiallyMissing"
    args={{
        rating: 4.1,
        difficulty: null,
        gpa: 3.6,
    }}
/>

<Story name="SmallScreenCompact">
    <div class="max-w-[320px]">
        <StatsCardTrio rating={4.5} difficulty={3.0} gpa={3.72} />
    </div>
</Story>
