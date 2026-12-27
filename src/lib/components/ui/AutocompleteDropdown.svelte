<script lang="ts">
    import type { Snippet } from "svelte";

    export type AutocompleteItem = {
        type: "course" | "instructor" | "club";
        code?: string;
        title: string;
        href: string;
    };

    export type AutocompleteGroup = {
        label: string;
        items: AutocompleteItem[];
    };

    let {
        items = [],
        groups = [],
        visible = false,
        emptyText = "No results found.",
        action = "navigate",
        id,
        activeIndex = -1,
        label = "Search suggestions",
        header,
    }: {
        items?: AutocompleteItem[];
        groups?: AutocompleteGroup[];
        visible?: boolean;
        emptyText?: string;
        action?: "navigate" | "review" | "schedule";
        id?: string;
        activeIndex?: number;
        label?: string;
        header?: Snippet;
    } = $props();

    // Build effective groups: use `groups` if provided, otherwise derive from `items`
    let effectiveGroups = $derived.by(() => {
        if (groups.length > 0) return groups;
        if (items.length === 0) return [];

        const grouped: Record<string, AutocompleteItem[]> = {};
        for (const item of items) {
            const key = item.type;
            if (!grouped[key]) grouped[key] = [];
            grouped[key].push(item);
        }

        const labelMap: Record<string, string> = {
            course: "Courses",
            instructor: "Instructors",
            club: "Clubs",
        };

        return Object.entries(grouped).map(([key, groupItems]) => ({
            label: labelMap[key] || key,
            items: groupItems,
        }));
    });

    let hasResults = $derived(
        effectiveGroups.length > 0 &&
            effectiveGroups.some((g) => g.items.length > 0),
    );

    let listEl = $state<HTMLUListElement | null>(null);

    $effect(() => {
        if (activeIndex < 0) return;
        listEl
            ?.querySelector('[aria-selected="true"]')
            ?.scrollIntoView({ block: "nearest" });
    });

    function handleMousedown(event: MouseEvent) {
        if (!(event.target as Element).closest("a")) event.preventDefault();
    }
</script>

{#if visible}
    <div
        class="absolute left-0 right-0 top-full z-50 mt-2 flex max-h-[min(25rem,calc(100vh-8rem))] flex-col rounded-xl border border-border bg-bg-elevated py-2 text-left shadow-xl"
        role="presentation"
        onmousedown={handleMousedown}
    >
        {@render header?.()}
        <ul
            bind:this={listEl}
            {id}
            class="min-h-0 overflow-y-auto"
            role="listbox"
            aria-label={label}
            tabindex="-1"
        >
            {#if !hasResults}
                <li
                    class="px-4 py-2 text-sm text-fg-muted"
                    role="option"
                    aria-disabled="true"
                    aria-selected="false"
                >
                    {emptyText}
                </li>
            {:else}
                {#each effectiveGroups as group, gi (gi)}
                    {#if group.items.length > 0}
                        {#if group.label}
                            <li
                                class="px-4 py-1 text-xs font-bold uppercase tracking-wide text-primary dark:text-blue-400"
                                role="presentation"
                            >
                                {group.label}
                            </li>
                        {/if}
                        {#each group.items as item, ii (ii)}
                            {@const flatIndex =
                                effectiveGroups
                                    .slice(0, gi)
                                    .reduce(
                                        (acc, g) => acc + g.items.length,
                                        0,
                                    ) + ii}
                            <li
                                id={id ? `${id}-opt-${flatIndex}` : undefined}
                                role="option"
                                aria-selected={activeIndex === flatIndex}
                            >
                                <a
                                    href={item.href}
                                    tabindex="-1"
                                    class="flex items-center gap-3 px-4 py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
                                    {activeIndex === flatIndex
                                        ? 'bg-bg-muted text-fg ring-2 ring-inset ring-ring'
                                        : 'text-fg hover:bg-bg-muted'}"
                                    data-action={action}
                                >
                                    {#if item.code}
                                        <span
                                            class="shrink-0 whitespace-nowrap font-semibold text-fg"
                                        >
                                            {item.code}
                                        </span>
                                    {/if}
                                    <span
                                        class="truncate text-sm text-fg-muted"
                                    >
                                        {item.title}
                                    </span>
                                </a>
                            </li>
                        {/each}
                    {/if}
                {/each}
            {/if}
        </ul>
    </div>
{/if}
