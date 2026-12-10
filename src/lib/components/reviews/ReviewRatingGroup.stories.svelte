<script context="module" lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import type { ComponentProps } from "svelte";
    import ReviewRatingGroup from "./ReviewRatingGroup.svelte";

    type Props = ComponentProps<typeof ReviewRatingGroup>;

    const { Story } = defineMeta({
        title: "reviews/ReviewRatingGroup",
        component: ReviewRatingGroup,
        tags: ["autodocs"],
    });
</script>

<Story
    name="InstructorRating"
    args={{ name: "instructor_rating", label: "Instructor Rating", value: 3 }}
>
    {#snippet template(args: Props)}
        <div class="max-w-md rounded-xl bg-[var(--bg-elevated)] p-6">
            <ReviewRatingGroup {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="Enjoyability"
    args={{ name: "enjoyability", label: "Enjoyability", value: 1 }}
>
    {#snippet template(args: Props)}
        <div class="max-w-md rounded-xl bg-[var(--bg-elevated)] p-6">
            <ReviewRatingGroup {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="Difficulty"
    args={{ name: "difficulty", label: "Difficulty", value: 5 }}
>
    {#snippet template(args: Props)}
        <div class="max-w-md rounded-xl bg-[var(--bg-elevated)] p-6">
            <ReviewRatingGroup {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="Recommendability"
    args={{
        name: "recommendability",
        label: "Recommendability",
        value: 4,
        disabled: true,
    }}
>
    {#snippet template(args: Props)}
        <div class="max-w-md rounded-xl bg-[var(--bg-elevated)] p-6">
            <ReviewRatingGroup {...args} />
        </div>
    {/snippet}
</Story>
