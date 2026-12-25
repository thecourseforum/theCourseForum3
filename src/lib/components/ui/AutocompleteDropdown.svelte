<script lang="ts">
    export type AutocompleteItem = {
        type: "course" | "instructor" | "club";
        code?: string;
        title: string;
        href: string;
    };

    export type AutocompleteGroup = {
        label: string;
        hint?: string;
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
    }: {
        items?: AutocompleteItem[];
        groups?: AutocompleteGroup[];
        visible?: boolean;
        emptyText?: string;
        action?: "navigate" | "review" | "schedule";
        id?: string;
        activeIndex?: number;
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
            hint: undefined,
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
        if (event.target === event.currentTarget) event.preventDefault();
    }
</script>

{#if visible}
    <ul
        bind:this={listEl}
        {id}
        class="absolute left-0 right-0 top-full z-50 mt-1 max-h-[calc(100vh-5rem)] min-w-48 overflow-y-auto rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--bg-elevated)] p-1 text-sm shadow-lg"
        role="listbox"
        aria-label="Search suggestions"
        tabindex="-1"
        onmousedown={handleMousedown}
    >
        {#if !hasResults}
            <li
                class="px-3 py-2 text-[var(--fg-muted)]"
                role="option"
                aria-disabled="true"
                aria-selected="false"
            >
                {emptyText}
            </li>
        {:else}
            {#each effectiveGroups as group, gi (gi)}
                {#if group.items.length > 0}
                    <li
                        class="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-[var(--fg-subtle)]"
                        role="presentation"
                    >
                        {group.label}
                        {#if group.hint}
                            <span
                                class="ml-2 normal-case text-[var(--fg-subtle)]"
                                >{group.hint}</span
                            >
                        {/if}
                    </li>
                    {#each group.items as item, ii (ii)}
                        {@const flatIndex =
                            effectiveGroups
                                .slice(0, gi)
                                .reduce((acc, g) => acc + g.items.length, 0) +
                            ii}
                        <li
                            id={id ? `${id}-opt-${flatIndex}` : undefined}
                            role="option"
                            aria-selected={activeIndex === flatIndex}
                        >
                            <a
                                href={item.href}
                                tabindex="-1"
                                class="flex flex-col gap-0.5 rounded-md px-3 py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2
                                    {activeIndex === flatIndex
                                    ? 'bg-[var(--bg-muted)] text-[var(--fg)] ring-2 ring-inset ring-[var(--ring)]'
                                    : 'text-[var(--fg)] hover:bg-[var(--bg-muted)]'}"
                                data-action={action}
                            >
                                {#if item.code}
                                    <span
                                        class="text-xs font-semibold text-[var(--primary)]"
                                    >
                                        {item.code}
                                    </span>
                                {/if}
                                <span
                                    class="text-sm font-medium text-[var(--fg)]"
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
{/if}
