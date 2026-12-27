<script lang="ts">
    import { goto } from "$app/navigation";
    import Icon from "$lib/components/ui/Icon.svelte";
    import AutocompleteDropdown from "$lib/components/ui/AutocompleteDropdown.svelte";
    import type {
        AutocompleteItem,
        AutocompleteGroup,
    } from "$lib/components/ui/AutocompleteDropdown.svelte";
    import {
        forgetRecentCourses,
        getRecentCourses,
    } from "$lib/utils/recent-courses";

    let {
        variant = "default",
        placeholder = "Search...",
        value = $bindable(""),
        action = "/search",
        mode = "courses",
        autocompleteAction = undefined,
        autocompleteTarget = undefined,
        containerClasses = "",
        inline = false,
    }: {
        variant?: "default" | "hero";
        placeholder?: string;
        value?: string;
        action?: string;
        mode?: "courses" | "clubs";
        autocompleteAction?: string;
        autocompleteTarget?: string;
        containerClasses?: string;
        inline?: boolean;
    } = $props();

    const uid = $props.id();
    const listboxId = `${uid}-listbox`;

    let open = $state(false);
    let suggestions = $state<{ query: string; groups: AutocompleteGroup[] }>({
        query: "",
        groups: [],
    });
    let recentItems = $state<AutocompleteItem[]>([]);
    let showRecent = $derived(mode === "courses" && value.length === 0);
    let hasRecent = $derived(showRecent && recentItems.length > 0);
    let autocompleteGroups = $derived.by(() => {
        if (value.length > 0) {
            return suggestions.query === value ? suggestions.groups : [];
        }
        return hasRecent ? [{ label: "", items: recentItems }] : [];
    });
    let autocompleteItems = $derived(
        autocompleteGroups.flatMap((g) => g.items),
    );
    let activeIndex = $derived.by(() => {
        void autocompleteItems;
        return -1;
    });
    let autocompleteVisible = $derived(
        open && (showRecent || autocompleteGroups.length > 0),
    );

    let inputEl = $state<HTMLInputElement | null>(null);
    let clearEl = $state<HTMLButtonElement | null>(null);
    let closeTimer: ReturnType<typeof setTimeout> | undefined;
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;

    function closeList() {
        open = false;
        activeIndex = -1;
    }

    function handleFocus() {
        clearTimeout(closeTimer);
        recentItems = getRecentCourses().map((course) => ({
            type: "course",
            code: `${course.mnemonic} ${course.number}`,
            title: course.title,
            href: `/${course.mnemonic}/${course.number}`,
        }));
        open = true;
    }

    function handleBlur(event: FocusEvent) {
        if (clearEl && event.relatedTarget === clearEl) {
            activeIndex = -1;
            return;
        }
        // Delay to allow click on autocomplete items
        closeTimer = setTimeout(closeList, 200);
    }

    function handleClearBlur(event: FocusEvent) {
        if (event.relatedTarget !== inputEl) {
            closeTimer = setTimeout(closeList, 200);
        }
    }

    function handleClearKeydown(event: KeyboardEvent) {
        if (event.key !== "Escape") return;
        inputEl?.focus();
        closeList();
    }

    function clearRecent() {
        forgetRecentCourses();
        inputEl?.focus();
        recentItems = [];
        activeIndex = -1;
    }

    function needsSuggestions(query: string) {
        return query === value && autocompleteItems.length === 0;
    }

    async function fetchAutocomplete(query: string) {
        const groups: AutocompleteGroup[] = [];
        try {
            const res = await fetch(
                `/api/search?q=${encodeURIComponent(query)}&mode=${mode}`,
            );
            const data = res.ok ? await res.json() : {};
            if (data.courses && data.courses.length > 0) {
                groups.push({
                    label: "Courses",
                    items: data.courses.map(
                        (c: {
                            mnemonic: string;
                            number: number;
                            title: string;
                            href: string;
                        }) => ({
                            type: "course" as const,
                            code: `${c.mnemonic} ${c.number}`,
                            title: c.title,
                            href: c.href,
                        }),
                    ),
                });
            }

            if (data.instructors && data.instructors.length > 0) {
                groups.push({
                    label: "Instructors",
                    items: data.instructors.map(
                        (i: { fullName: string; href: string }) => ({
                            type: "instructor" as const,
                            title: i.fullName,
                            href: i.href,
                        }),
                    ),
                });
            }

            if (data.subdepartments && data.subdepartments.length > 0) {
                groups.push({
                    label: "Departments",
                    items: data.subdepartments.map(
                        (d: {
                            mnemonic: string;
                            name: string;
                            href: string;
                        }) => ({
                            type: "course" as const,
                            code: d.mnemonic,
                            title: d.name,
                            href: d.href,
                        }),
                    ),
                });
            }
        } catch {
            groups.length = 0;
        }
        if (needsSuggestions(query)) suggestions = { query, groups };
    }

    function handleInput(event: Event) {
        const target = event.target as HTMLInputElement;
        const query = target.value;
        value = query;
        open = true;

        // Debounced autocomplete fetch
        if (debounceTimer) clearTimeout(debounceTimer);
        if (query.length < 2 || !needsSuggestions(query)) return;
        debounceTimer = setTimeout(() => {
            if (needsSuggestions(query)) fetchAutocomplete(query);
        }, 250);
    }

    function handleKeydown(event: KeyboardEvent) {
        if (event.isComposing) return;

        const count = autocompleteItems.length;

        switch (event.key) {
            case "ArrowDown":
            case "ArrowUp":
                if (count === 0) return;
                event.preventDefault();
                if (!open) {
                    open = true;
                } else if (event.key === "ArrowDown") {
                    activeIndex = (activeIndex + 1) % count;
                } else {
                    activeIndex =
                        activeIndex <= 0 ? count - 1 : activeIndex - 1;
                }
                break;
            case "Enter":
                if (autocompleteVisible && activeIndex >= 0) {
                    event.preventDefault();
                    const { href } = autocompleteItems[activeIndex];
                    closeList();
                    goto(href);
                }
                break;
            case "Escape":
                if (open) {
                    event.preventDefault();
                    closeList();
                } else {
                    inputEl?.blur();
                }
                break;
        }
    }

    let isHero = $derived(variant === "hero");
</script>

<form
    {action}
    method="get"
    class="relative {isHero ? 'w-full max-w-2xl' : 'w-full'} {containerClasses}"
    role="search"
    aria-label="Search {mode}"
>
    <input type="hidden" name="mode" value={mode} />
    {#if autocompleteAction}
        <input
            type="hidden"
            name="autocomplete_action"
            value={autocompleteAction}
        />
    {/if}
    {#if autocompleteTarget}
        <input
            type="hidden"
            name="autocomplete_target"
            value={autocompleteTarget}
        />
    {/if}

    <div class="relative flex items-center">
        <span
            class="pointer-events-none absolute {isHero
                ? 'left-5 text-primary dark:text-blue-400'
                : 'left-3 text-fg-muted'}"
            aria-hidden="true"
        >
            <Icon name="Search" size={isHero ? "md" : "sm"} />
        </span>

        <input
            bind:this={inputEl}
            type="search"
            name="q"
            {placeholder}
            {value}
            oninput={handleInput}
            onfocus={handleFocus}
            onblur={handleBlur}
            onkeydown={handleKeydown}
            autocomplete="off"
            aria-label={placeholder}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={autocompleteVisible}
            aria-controls={listboxId}
            aria-activedescendant={autocompleteVisible && activeIndex >= 0
                ? `${listboxId}-opt-${activeIndex}`
                : undefined}
            class="{isHero
                ? 'h-14 pl-14 pr-16 text-base rounded-2xl border-border bg-bg-elevated shadow-xl'
                : inline
                  ? 'h-9 pl-9 pr-3 text-sm rounded border-transparent bg-bg-muted'
                  : 'h-9 pl-9 pr-11 text-base md:text-sm rounded-lg border-transparent bg-bg-muted'}
                peer w-full border
                text-fg placeholder-fg-subtle
                transition-colors duration-150
                focus:border-primary focus:bg-bg focus:outline-none focus:ring-3 focus:ring-ring/15"
        />

        {#if !inline}
            <button
                type="submit"
                class="absolute flex items-center justify-center bg-primary text-white transition-colors peer-placeholder-shown:invisible hover:bg-primary-hover
                    {isHero
                    ? 'right-2 h-10 w-10 rounded-xl shadow-md'
                    : 'right-1 h-7 w-7 rounded-md'} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                aria-label="Submit search"
            >
                <Icon name="ArrowRight" size="sm" />
            </button>
        {/if}
    </div>

    {#snippet recentHeader()}
        <div class="flex items-center justify-between px-4 py-1">
            <span
                class="text-xs font-bold uppercase tracking-wide text-primary dark:text-blue-400"
            >
                Recently viewed
            </span>
            <button
                bind:this={clearEl}
                type="button"
                class="rounded px-1 text-xs text-fg-muted hover:text-fg hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Clear recently viewed"
                onclick={clearRecent}
                onblur={handleClearBlur}
                onkeydown={handleClearKeydown}
            >
                Clear
            </button>
        </div>
    {/snippet}

    <AutocompleteDropdown
        id={listboxId}
        label={hasRecent ? "Recently viewed" : "Search suggestions"}
        header={hasRecent ? recentHeader : undefined}
        {activeIndex}
        items={autocompleteItems}
        groups={autocompleteGroups}
        visible={autocompleteVisible}
        emptyText="Try CS 2100 or a professor's name"
        action="navigate"
    />
</form>
