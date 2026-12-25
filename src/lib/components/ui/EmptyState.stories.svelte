<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import type { ComponentProps } from "svelte";
    import EmptyState from "./EmptyState.svelte";
    import FileQuestionMark from "@lucide/svelte/icons/file-question-mark";
    import SearchX from "@lucide/svelte/icons/search-x";

    const { Story } = defineMeta({
        title: "ui/EmptyState",
        component: EmptyState,
        tags: ["autodocs"],
    });

    type StoryArgs = ComponentProps<typeof EmptyState>;
</script>

<Story name="TitleOnly" args={{ title: "No results found" }}>
    {#snippet template(args: StoryArgs)}
        <div
            class="p-8 bg-[var(--bg-elevated)] rounded-xl border border-[var(--border)]"
        >
            <EmptyState {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="TitleAndDescription"
    args={{
        title: "No reviews yet",
        description:
            "Be the first to leave a review for this course and help fellow students.",
    }}
>
    {#snippet template(args: StoryArgs)}
        <div
            class="p-8 bg-[var(--bg-elevated)] rounded-xl border border-[var(--border)]"
        >
            <EmptyState {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="WithIcon"
    args={{
        title: "No courses found",
        description:
            "Try adjusting your search filters or browse all departments.",
        icon: SearchX,
    }}
>
    {#snippet template(args: StoryArgs)}
        <div
            class="p-8 bg-[var(--bg-elevated)] rounded-xl border border-[var(--border)]"
        >
            <EmptyState {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="WithActionButton"
    args={{
        title: "No reviews written",
        description:
            "Share your experience to help other students make informed decisions.",
        actionLabel: "Write a Review",
        actionHref: "/reviews/new",
    }}
>
    {#snippet template(args: StoryArgs)}
        <div
            class="p-8 bg-[var(--bg-elevated)] rounded-xl border border-[var(--border)]"
        >
            <EmptyState {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="FullEmptyState"
    args={{
        title: "No search results",
        description:
            "We couldn't find anything matching your query. Try different keywords or browse by department.",
        icon: FileQuestionMark,
        actionLabel: "Browse Departments",
        actionHref: "/departments",
    }}
>
    {#snippet template(args: StoryArgs)}
        <div
            class="p-8 bg-[var(--bg-elevated)] rounded-xl border border-[var(--border)]"
        >
            <EmptyState {...args} />
        </div>
    {/snippet}
</Story>
