<script module lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import type { ComponentProps } from "svelte";
    import RecencyToggle from "./RecencyToggle.svelte";

    const { Story } = defineMeta({
        title: "ui/RecencyToggle",
        component: RecencyToggle,
        tags: ["autodocs"],
    });

    type Props = ComponentProps<typeof RecencyToggle>;
</script>

<Story
    name="LatestSemesterActive"
    args={{
        options: [
            { label: "Latest Semester", value: "latest" },
            { label: "Last 5 Years", value: "5yr" },
        ],
        selected: "latest",
        onSelect: (value) => console.log("selected:", value),
    }}
>
    {#snippet template(args: Props)}
        <RecencyToggle {...args} />
    {/snippet}
</Story>

<Story
    name="Last5YearsActive"
    args={{
        options: [
            { label: "Latest Semester", value: "latest" },
            { label: "Last 5 Years", value: "5yr" },
        ],
        selected: "5yr",
        onSelect: (value) => console.log("selected:", value),
    }}
>
    {#snippet template(args: Props)}
        <RecencyToggle {...args} />
    {/snippet}
</Story>

<Story
    name="HoverState"
    args={{
        options: [
            { label: "Latest Semester", value: "latest" },
            { label: "Last 5 Years", value: "5yr" },
        ],
        selected: "latest",
        onSelect: (value) => console.log("selected:", value),
    }}
>
    {#snippet template(args: Props)}
        <p class="mb-2 text-xs text-[var(--fg-muted)]">
            Hover over the inactive option to see the hover state.
        </p>
        <RecencyToggle {...args} />
    {/snippet}
</Story>

<Story
    name="CustomLabels"
    args={{
        options: [
            { label: "This Week", value: "week" },
            { label: "All Time", value: "all" },
        ],
        selected: "week",
        onSelect: (value) => console.log("selected:", value),
    }}
>
    {#snippet template(args: Props)}
        <RecencyToggle {...args} />
    {/snippet}
</Story>
