<script context="module" lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import type { ComponentProps } from "svelte";
    import ReviewWorkloadField from "./ReviewWorkloadField.svelte";

    const { Story } = defineMeta({
        title: "reviews/ReviewWorkloadField",
        component: ReviewWorkloadField,
        tags: ["autodocs"],
    });

    type StoryArgs = ComponentProps<typeof ReviewWorkloadField>;
</script>

<Story
    name="Default"
    args={{
        name: "amount_reading",
        label: "Reading",
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="w-72 p-4">
            <ReviewWorkloadField {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="FilledValue5"
    args={{
        name: "amount_reading",
        label: "Reading",
        value: 5,
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="w-72 p-4">
            <ReviewWorkloadField {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="AtMax"
    args={{
        name: "amount_homework",
        label: "Homework",
        value: 20,
        max: 20,
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="w-72 p-4">
            <ReviewWorkloadField {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="Disabled"
    args={{
        name: "amount_writing",
        label: "Writing",
        value: 3,
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="w-72 p-4">
            <fieldset disabled>
                <ReviewWorkloadField {...args} />
            </fieldset>
        </div>
    {/snippet}
</Story>

<Story
    name="ClubModeLabel"
    args={{
        name: "amount_group",
        label: "Meetings",
        value: 2,
        max: 20,
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="w-72 p-4">
            <ReviewWorkloadField {...args} />
        </div>
    {/snippet}
</Story>
