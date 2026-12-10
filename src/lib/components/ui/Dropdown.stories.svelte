<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Dropdown from "./Dropdown.svelte";
    import Icon from "./Icon.svelte";

    const { Story } = defineMeta({
        title: "ui/Dropdown",
        component: Dropdown,
        tags: ["autodocs"],
    });
</script>

<Story name="ClosedDefault" args={{ id: "closed-default", align: "left" }}>
    {#snippet template(args)}
        <div class="p-8">
            <Dropdown {...args}>
                {#snippet trigger()}
                    <Icon name="ChevronDown" size="sm" />
                {/snippet}
                <button
                    role="menuitem"
                    class="w-full rounded-md p-2 px-3 text-left text-sm text-[var(--fg)] hover:bg-[var(--bg-muted)]"
                >
                    Profile
                </button>
                <button
                    role="menuitem"
                    class="w-full rounded-md p-2 px-3 text-left text-sm text-[var(--fg)] hover:bg-[var(--bg-muted)]"
                >
                    Settings
                </button>
                <button
                    role="menuitem"
                    class="w-full rounded-md p-2 px-3 text-left text-sm text-[var(--fg)] hover:bg-[var(--bg-muted)]"
                >
                    Log out
                </button>
            </Dropdown>
        </div>
    {/snippet}
</Story>

<Story
    name="OpenRightAligned"
    args={{ id: "open-right", align: "right", open: true }}
>
    {#snippet template(args)}
        <div class="flex justify-end p-8">
            <Dropdown {...args}>
                {#snippet trigger()}
                    <Icon name="EllipsisVertical" size="sm" />
                {/snippet}
                <button
                    role="menuitem"
                    class="w-full rounded-md p-2 px-3 text-left text-sm text-[var(--fg)] hover:bg-[var(--bg-muted)]"
                >
                    Edit
                </button>
                <button
                    role="menuitem"
                    class="w-full rounded-md p-2 px-3 text-left text-sm text-[var(--fg)] hover:bg-[var(--bg-muted)]"
                >
                    Duplicate
                </button>
                <button
                    role="menuitem"
                    class="w-full rounded-md p-2 px-3 text-left text-sm text-[var(--fg)] hover:bg-[var(--bg-muted)]"
                >
                    Archive
                </button>
            </Dropdown>
        </div>
    {/snippet}
</Story>

<Story
    name="WithHeaderAndDivider"
    args={{ id: "header-divider", align: "left", open: true }}
>
    {#snippet template(args)}
        <div class="p-8">
            <Dropdown {...args}>
                {#snippet trigger()}
                    <Icon name="Menu" size="sm" />
                {/snippet}
                <div
                    class="px-3 py-2 text-xs font-semibold tracking-wide text-[var(--fg-muted)] uppercase"
                >
                    Account
                </div>
                <button
                    role="menuitem"
                    class="w-full rounded-md p-2 px-3 text-left text-sm text-[var(--fg)] hover:bg-[var(--bg-muted)]"
                >
                    Profile
                </button>
                <button
                    role="menuitem"
                    class="w-full rounded-md p-2 px-3 text-left text-sm text-[var(--fg)] hover:bg-[var(--bg-muted)]"
                >
                    Settings
                </button>
                <div
                    class="my-1 border-t border-[var(--border)]"
                    role="separator"
                ></div>
                <div
                    class="px-3 py-2 text-xs font-semibold tracking-wide text-[var(--fg-muted)] uppercase"
                >
                    Actions
                </div>
                <button
                    role="menuitem"
                    class="w-full rounded-md p-2 px-3 text-left text-sm text-[var(--fg)] hover:bg-[var(--bg-muted)]"
                >
                    Export data
                </button>
            </Dropdown>
        </div>
    {/snippet}
</Story>

<Story
    name="DangerItem"
    args={{ id: "danger-item", align: "left", open: true }}
>
    {#snippet template(args)}
        <div class="p-8">
            <Dropdown {...args}>
                {#snippet trigger()}
                    <Icon name="EllipsisVertical" size="sm" />
                {/snippet}
                <button
                    role="menuitem"
                    class="w-full rounded-md p-2 px-3 text-left text-sm text-[var(--fg)] hover:bg-[var(--bg-muted)]"
                >
                    Edit
                </button>
                <button
                    role="menuitem"
                    class="w-full rounded-md p-2 px-3 text-left text-sm text-[var(--fg)] hover:bg-[var(--bg-muted)]"
                >
                    Move
                </button>
                <div
                    class="my-1 border-t border-[var(--border)]"
                    role="separator"
                ></div>
                <button
                    role="menuitem"
                    class="w-full rounded-md p-2 px-3 text-left text-sm text-[var(--danger)] hover:bg-red-50 dark:hover:bg-red-950"
                >
                    <span class="inline-flex items-center gap-2">
                        <Icon name="Trash2" size="xs" />
                        Delete
                    </span>
                </button>
            </Dropdown>
        </div>
    {/snippet}
</Story>

<Story name="ManyItems" args={{ id: "many-items", align: "left", open: true }}>
    {#snippet template(args)}
        <div class="p-8">
            <Dropdown {...args}>
                {#snippet trigger()}
                    <Icon name="ChevronDown" size="sm" />
                {/snippet}
                {#each ["Dashboard", "Courses", "Instructors", "Reviews", "Schedule", "Bookmarks", "History", "Settings"] as item (item)}
                    <button
                        role="menuitem"
                        class="w-full rounded-md p-2 px-3 text-left text-sm text-[var(--fg)] hover:bg-[var(--bg-muted)]"
                    >
                        {item}
                    </button>
                {/each}
            </Dropdown>
        </div>
    {/snippet}
</Story>

<Story
    name="LeftAligned"
    args={{ id: "left-aligned", align: "left", open: true }}
>
    {#snippet template(args)}
        <div class="p-8">
            <Dropdown {...args}>
                {#snippet trigger()}
                    <span
                        class="inline-flex items-center gap-1 text-sm font-medium text-[var(--fg)]"
                    >
                        Options
                        <Icon name="ChevronDown" size="xs" />
                    </span>
                {/snippet}
                <button
                    role="menuitem"
                    class="w-full rounded-md p-2 px-3 text-left text-sm text-[var(--fg)] hover:bg-[var(--bg-muted)]"
                >
                    Sort by name
                </button>
                <button
                    role="menuitem"
                    class="w-full rounded-md p-2 px-3 text-left text-sm text-[var(--fg)] hover:bg-[var(--bg-muted)]"
                >
                    Sort by date
                </button>
                <button
                    role="menuitem"
                    class="w-full rounded-md p-2 px-3 text-left text-sm text-[var(--fg)] hover:bg-[var(--bg-muted)]"
                >
                    Sort by rating
                </button>
            </Dropdown>
        </div>
    {/snippet}
</Story>
