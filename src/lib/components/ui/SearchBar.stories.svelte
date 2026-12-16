<script module lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import type { ComponentProps } from "svelte";
    import SearchBar from "./SearchBar.svelte";

    const { Story } = defineMeta({
        title: "ui/SearchBar",
        component: SearchBar,
        tags: ["autodocs"],
    });

    type StoryArgs = Partial<ComponentProps<typeof SearchBar>>;
</script>

<Story
    name="HeaderDefault"
    args={{
        variant: "default",
        placeholder: "Search courses or instructors...",
        value: "",
        action: "/search",
        mode: "courses",
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="w-80 p-4">
            <SearchBar {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="HeaderWithValue"
    args={{
        variant: "default",
        placeholder: "Search courses or instructors...",
        value: "CS 2100",
        action: "/search",
        mode: "courses",
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="w-80 p-4">
            <SearchBar {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="HeroLanding"
    args={{
        variant: "hero",
        placeholder: "Search for courses, instructors, or clubs...",
        value: "",
        action: "/search",
        mode: "courses",
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="flex justify-center bg-[var(--bg)] p-12">
            <SearchBar {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="HeroFocused"
    args={{
        variant: "hero",
        placeholder: "Search for courses, instructors, or clubs...",
        value: "Intro to",
        action: "/search",
        mode: "courses",
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="flex justify-center bg-[var(--bg)] p-12">
            <SearchBar {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="InlineVariant"
    args={{
        variant: "default",
        placeholder: "Quick search...",
        value: "",
        action: "/search",
        mode: "courses",
        inline: true,
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="flex items-center gap-4 p-4">
            <span class="text-sm text-[var(--fg-muted)]">Filter:</span>
            <div class="w-64">
                <SearchBar {...args} />
            </div>
        </div>
    {/snippet}
</Story>

<Story
    name="MobileResponsive"
    args={{
        variant: "hero",
        placeholder: "Search courses...",
        value: "",
        action: "/search",
        mode: "clubs",
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="w-full max-w-sm p-4">
            <SearchBar {...args} />
        </div>
    {/snippet}
</Story>
