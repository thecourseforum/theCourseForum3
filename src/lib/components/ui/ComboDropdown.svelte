<script lang="ts">
    import { onMount } from "svelte";

    let {
        name,
        choices,
        selected = $bindable(""),
        placeholder = "Any",
        ariaLabel,
        inputId,
        mnemonicSearch = false,
        submitOnSelect = false,
    }: {
        name: string;
        choices: Array<{ value: string; label: string }>;
        selected?: string;
        placeholder?: string;
        ariaLabel?: string;
        inputId?: string;
        mnemonicSearch?: boolean;
        submitOnSelect?: boolean;
    } = $props();

    let isOpen = $state(false);
    let isFocused = $state(false);
    let inputValue = $state("");
    let activeIndex = $state(-1);
    let root: HTMLDivElement | null = $state(null);
    let listboxRef: HTMLUListElement | null = $state(null);

    const selectedLabel = $derived(
        choices.find((opt) => opt.value === selected)?.label ?? "",
    );

    const filteredChoices = $derived.by(() => {
        const query = inputValue.trim().toLowerCase();
        if (!query) return choices;
        return choices.filter((opt) => {
            const label = opt.label.toLowerCase();
            const value = opt.value.toLowerCase();
            if (mnemonicSearch) {
                return (
                    label.startsWith(query) ||
                    value.startsWith(query) ||
                    label.includes(query)
                );
            }
            return label.includes(query) || value.includes(query);
        });
    });

    const listboxId = $derived(`${inputId ?? name}-listbox`);

    $effect(() => {
        if (!isFocused) {
            inputValue = selectedLabel;
        }
    });

    function handleInput(event: Event) {
        const target = event.target as HTMLInputElement;
        inputValue = target.value;
        isOpen = true;
        activeIndex = -1;
    }

    function handleFocus() {
        isFocused = true;
        isOpen = true;
        activeIndex = -1;
    }

    function handleBlur() {
        isFocused = false;
        setTimeout(() => {
            if (!isFocused) {
                isOpen = false;
                inputValue = selectedLabel;
                activeIndex = -1;
            }
        }, 120);
    }

    function handleKeydown(event: KeyboardEvent) {
        if (!isOpen && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
            isOpen = true;
            event.preventDefault();
            return;
        }

        if (!isOpen) return;

        switch (event.key) {
            case "ArrowDown":
                event.preventDefault();
                activeIndex = Math.min(
                    activeIndex + 1,
                    filteredChoices.length - 1,
                );
                scrollToActive();
                break;
            case "ArrowUp":
                event.preventDefault();
                activeIndex = Math.max(activeIndex - 1, 0);
                scrollToActive();
                break;
            case "Enter":
                event.preventDefault();
                if (activeIndex >= 0 && activeIndex < filteredChoices.length) {
                    selectOption(filteredChoices[activeIndex]);
                }
                break;
            case "Escape":
                event.preventDefault();
                isOpen = false;
                inputValue = selectedLabel;
                activeIndex = -1;
                break;
        }
    }

    function scrollToActive() {
        if (!listboxRef || activeIndex < 0) return;
        const items = listboxRef.querySelectorAll('[role="option"]');
        items[activeIndex]?.scrollIntoView({ block: "nearest" });
    }

    function selectOption(option: { value: string; label: string }) {
        selected = option.value;
        inputValue = option.label;
        isOpen = false;
        activeIndex = -1;
        if (submitOnSelect) {
            root?.closest("form")?.requestSubmit();
        }
    }

    onMount(() => {
        const handler = (event: MouseEvent) => {
            if (!root) return;
            if (!root.contains(event.target as Node)) {
                isOpen = false;
                isFocused = false;
                inputValue = selectedLabel;
                activeIndex = -1;
            }
        };
        document.addEventListener("click", handler);
        return () => document.removeEventListener("click", handler);
    });
</script>

<div bind:this={root} class="relative">
    <input
        type="text"
        class="h-10 w-full rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--fg)] transition placeholder:text-[var(--fg-subtle)] focus:border-[var(--ring)] focus:ring-3 focus:ring-blue-500/15 focus:outline-none"
        {placeholder}
        autocomplete="off"
        id={inputId}
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-activedescendant={activeIndex >= 0
            ? `${listboxId}-opt-${activeIndex}`
            : undefined}
        aria-autocomplete="list"
        role="combobox"
        value={inputValue}
        oninput={handleInput}
        onfocus={handleFocus}
        onblur={handleBlur}
        onkeydown={handleKeydown}
    />

    {#if isOpen}
        <ul
            bind:this={listboxRef}
            id={listboxId}
            role="listbox"
            class="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded border border-[var(--border)] bg-[var(--bg-elevated)] p-1 shadow-lg"
        >
            {#if filteredChoices.length === 0}
                <li class="px-3 py-2 text-sm text-[var(--fg-muted)]">
                    No results found.
                </li>
            {:else}
                {#each filteredChoices as option, i (option.value)}
                    <li
                        id="{listboxId}-opt-{i}"
                        role="option"
                        aria-selected={option.value === selected}
                        class="flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-2 text-sm transition {i ===
                        activeIndex
                            ? 'bg-[var(--bg-muted)] text-[var(--fg)]'
                            : option.value === selected
                              ? 'bg-[var(--bg-muted)] text-[var(--fg)]'
                              : 'text-[var(--fg)] hover:bg-[var(--bg-muted)]'}"
                        onmousedown={(e) => e.preventDefault()}
                        onclick={() => selectOption(option)}
                        onkeydown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                selectOption(option);
                            }
                        }}
                        onmouseenter={() => (activeIndex = i)}
                    >
                        <span>{option.label}</span>
                        {#if option.value === selected}
                            <svg
                                class="h-4 w-4 text-[var(--primary)]"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                stroke-width="2"
                                aria-hidden="true"
                            >
                                <path
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    d="M5 13l4 4L19 7"
                                />
                            </svg>
                        {/if}
                    </li>
                {/each}
            {/if}
        </ul>
    {/if}

    <input type="hidden" {name} value={selected} />
</div>
