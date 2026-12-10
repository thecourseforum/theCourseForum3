<script lang="ts">
    let {
        options,
        selected,
        onSelect,
        buildHref,
    }: {
        options: [
            { label: string; value: string },
            { label: string; value: string },
        ];
        selected: string;
        onSelect?: (value: string) => void;
        /** Optional function to build an href for each option. When provided, renders as anchor links (real navigation) instead of buttons. */
        buildHref?: (value: string) => string;
    } = $props();
</script>

<!-- Segmented box toggle (tcf2 .recency-toggle): bg-muted container, rounded
     (not pill), p-1; each option rounded-md, active gets bg-elevated + shadow. -->
<div
    class="inline-flex items-center rounded bg-[var(--bg-muted)] p-1"
    role="radiogroup"
    aria-label="Time range"
>
    {#each options as option (option.value)}
        {#if buildHref}
            <a
                href={buildHref(option.value)}
                role="radio"
                aria-checked={selected === option.value}
                class="rounded-md px-3 py-2 text-sm font-medium no-underline transition-colors duration-150
                    focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-1 focus-visible:outline-none
                    {selected === option.value
                    ? 'bg-[var(--bg-elevated)] text-[var(--fg)] shadow-sm'
                    : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'}"
            >
                {option.label}
            </a>
        {:else}
            <button
                type="button"
                role="radio"
                aria-checked={selected === option.value}
                class="rounded-md px-3 py-2 text-sm font-medium transition-colors duration-150
                    focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-1 focus-visible:outline-none
                    {selected === option.value
                    ? 'bg-[var(--bg-elevated)] text-[var(--fg)] shadow-sm'
                    : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'}"
                onclick={() => onSelect?.(option.value)}
            >
                {option.label}
            </button>
        {/if}
    {/each}
</div>
