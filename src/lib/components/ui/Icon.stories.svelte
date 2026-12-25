<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import type { ComponentProps } from "svelte";
    import Icon from "./Icon.svelte";

    const { Story } = defineMeta({
        title: "ui/Icon",
        component: Icon,
        tags: ["autodocs"],
    });

    type StoryArgs = ComponentProps<typeof Icon>;
</script>

<Story name="SearchIcon" args={{ name: "Search", size: "md" }}>
    {#snippet template(args: StoryArgs)}
        <div class="flex items-center gap-2 p-4">
            <Icon {...args} />
            <span class="text-sm text-[var(--fg-muted)]">Search</span>
        </div>
    {/snippet}
</Story>

<Story name="UsersIcon" args={{ name: "Users", size: "md" }}>
    {#snippet template(args: StoryArgs)}
        <div class="flex items-center gap-2 p-4">
            <Icon {...args} />
            <span class="text-sm text-[var(--fg-muted)]">Users</span>
        </div>
    {/snippet}
</Story>

<Story name="ChevronDown" args={{ name: "ChevronDown", size: "md" }}>
    {#snippet template(args: StoryArgs)}
        <div class="flex items-center gap-2 p-4">
            <Icon {...args} />
            <span class="text-sm text-[var(--fg-muted)]">ChevronDown</span>
        </div>
    {/snippet}
</Story>

<Story name="MoonSun" args={{ name: "Moon", size: "md" }}>
    {#snippet template()}
        <div class="flex items-center gap-4 p-4">
            <div class="flex items-center gap-2">
                <Icon name="Moon" size="md" />
                <span class="text-sm text-[var(--fg-muted)]">Moon</span>
            </div>
            <div class="flex items-center gap-2">
                <Icon name="Sun" size="md" />
                <span class="text-sm text-[var(--fg-muted)]">Sun</span>
            </div>
        </div>
    {/snippet}
</Story>

<Story name="MultipleIcons" args={{ name: "BookOpen", size: "md" }}>
    {#snippet template()}
        <div class="flex items-center gap-4 p-4">
            <Icon name="BookOpen" size="md" />
            <Icon name="Calendar" size="md" />
            <Icon name="Heart" size="md" />
            <Icon name="Users" size="md" />
            <Icon name="GraduationCap" size="md" />
        </div>
    {/snippet}
</Story>

<Story name="AllSizes" args={{ name: "Search", size: "md" }}>
    {#snippet template()}
        <div class="flex items-center gap-4 p-4">
            <div class="flex flex-col items-center gap-1">
                <Icon name="Search" size="xs" />
                <span class="text-xs text-[var(--fg-subtle)]">xs (12px)</span>
            </div>
            <div class="flex flex-col items-center gap-1">
                <Icon name="Search" size="sm" />
                <span class="text-xs text-[var(--fg-subtle)]">sm (16px)</span>
            </div>
            <div class="flex flex-col items-center gap-1">
                <Icon name="Search" size="md" />
                <span class="text-xs text-[var(--fg-subtle)]">md (20px)</span>
            </div>
            <div class="flex flex-col items-center gap-1">
                <Icon name="Search" size="lg" />
                <span class="text-xs text-[var(--fg-subtle)]">lg (24px)</span>
            </div>
            <div class="flex flex-col items-center gap-1">
                <Icon name="Search" size={32} />
                <span class="text-xs text-[var(--fg-subtle)]">32px</span>
            </div>
        </div>
    {/snippet}
</Story>
