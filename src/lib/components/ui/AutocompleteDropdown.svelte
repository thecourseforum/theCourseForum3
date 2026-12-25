<script lang="ts">
    import { goto } from "$app/navigation";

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
    }: {
        items?: AutocompleteItem[];
        groups?: AutocompleteGroup[];
        visible?: boolean;
        emptyText?: string;
        action?: "navigate" | "review" | "schedule";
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

    let activeIndex = $state(-1);

    // Flatten all items for keyboard nav
    let flatItems = $derived(effectiveGroups.flatMap((g) => g.items));

    function handleKeydown(event: KeyboardEvent) {
        if (!visible || !hasResults) return;

        switch (event.key) {
            case "ArrowDown":
                event.preventDefault();
                activeIndex = (activeIndex + 1) % flatItems.length;
                break;
            case "ArrowUp":
                event.preventDefault();
                activeIndex =
                    activeIndex <= 0 ? flatItems.length - 1 : activeIndex - 1;
                break;
            case "Enter":
                event.preventDefault();
                if (activeIndex >= 0 && flatItems[activeIndex]) {
                    const { href } = flatItems[activeIndex];
                    activeIndex = -1;
                    goto(href);
                }
                break;
            case "Escape":
                event.preventDefault();
                activeIndex = -1;
                break;
        }
    }
</script>

{#if visible}
    <ul
        class="absolute left-0 right-0 top-full z-50 mt-1 min-w-48 overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--bg-elevated)] p-1 text-sm shadow-lg"
        role="listbox"
        aria-label="Search suggestions"
        onkeydown={handleKeydown}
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
                            role="option"
                            aria-selected={activeIndex === flatIndex}
                        >
                            <a
                                href={item.href}
                                class="flex flex-col gap-0.5 rounded-md px-3 py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2
                                    {activeIndex === flatIndex
                                    ? 'bg-[var(--bg-muted)] text-[var(--fg)]'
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
