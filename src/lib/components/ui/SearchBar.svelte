<script lang="ts">
    import { goto } from "$app/navigation";
    import Icon from "$lib/components/ui/Icon.svelte";
    import AutocompleteDropdown from "$lib/components/ui/AutocompleteDropdown.svelte";
    import type {
        AutocompleteItem,
        AutocompleteGroup,
    } from "$lib/components/ui/AutocompleteDropdown.svelte";
    import ArrowRight from "@lucide/svelte/icons/arrow-right";
    import Search from "@lucide/svelte/icons/search";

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
    let activeIndex = $state(-1);
    let autocompleteItems = $state<AutocompleteItem[]>([]);
    let autocompleteGroups = $state<AutocompleteGroup[]>([]);
    let autocompleteVisible = $derived(
        open && value.length > 0 && autocompleteGroups.length > 0,
    );

    let inputEl = $state<HTMLInputElement | null>(null);
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    let latestRequest = 0;

    function closeList() {
        open = false;
        activeIndex = -1;
    }

    function handleFocus() {
        open = true;
    }

    function handleBlur() {
        // Delay to allow click on autocomplete items
        setTimeout(closeList, 200);
    }

    function setGroups(groups: AutocompleteGroup[]) {
        autocompleteGroups = groups;
        autocompleteItems = groups.flatMap((g) => g.items);
        activeIndex = -1;
    }

    async function fetchAutocomplete(query: string) {
        const request = latestRequest;
        if (!query || query.length < 2) {
            setGroups([]);
            return;
        }
        try {
            const res = await fetch(
                `/api/search?q=${encodeURIComponent(query)}&mode=${mode}`,
            );
            const data = res.ok ? await res.json() : {};
            if (request !== latestRequest) return;

            const groups: AutocompleteGroup[] = [];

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

            setGroups(groups);
        } catch {
            if (request === latestRequest) setGroups([]);
        }
    }

    function handleInput(event: Event) {
        const target = event.target as HTMLInputElement;
        value = target.value;
        open = true;
        activeIndex = -1;
        latestRequest++;

        // Debounced autocomplete fetch
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            fetchAutocomplete(value);
        }, 250);
    }

    function handleKeydown(event: KeyboardEvent) {
        if (event.isComposing) return;

        const count = autocompleteItems.length;

        switch (event.key) {
            case "ArrowDown":
            case "ArrowUp":
                if (!value || count === 0) return;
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
                if (autocompleteVisible) {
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
                ? 'left-5 text-[var(--primary)] dark:text-blue-400'
                : 'left-3 text-[var(--fg-muted)]'}"
            aria-hidden="true"
        >
            <Icon icon={Search} size={isHero ? "md" : "sm"} />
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
                ? 'h-14 pl-14 pr-16 text-base rounded-[var(--radius-2xl)] border-[var(--border)] bg-[var(--bg-elevated)] shadow-xl'
                : inline
                  ? 'h-9 pl-9 pr-3 text-sm rounded border-transparent bg-[var(--bg-muted)]'
                  : 'h-9 pl-9 pr-11 text-base md:text-sm rounded-[var(--radius-lg)] border-transparent bg-[var(--bg-muted)]'}
                peer w-full border
                text-[var(--fg)] placeholder-[var(--fg-subtle)]
                transition-colors duration-150
                focus:border-[var(--primary)] focus:bg-[var(--bg)] focus:outline-none focus:ring-3 focus:ring-[var(--ring)]/15"
        />

        {#if !inline}
            <button
                type="submit"
                class="absolute flex items-center justify-center bg-[var(--primary)] text-white transition-colors peer-placeholder-shown:invisible hover:bg-[var(--primary-hover)]
                    {isHero
                    ? 'right-2 h-10 w-10 rounded-[var(--radius-xl)] shadow-md'
                    : 'right-1 h-7 w-7 rounded-[var(--radius-md)]'} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
                aria-label="Submit search"
            >
                <Icon icon={ArrowRight} size="sm" />
            </button>
        {/if}
    </div>

    <AutocompleteDropdown
        id={listboxId}
        {activeIndex}
        items={autocompleteItems}
        groups={autocompleteGroups}
        visible={autocompleteVisible}
        emptyText="No results found."
        action="navigate"
    />
</form>
