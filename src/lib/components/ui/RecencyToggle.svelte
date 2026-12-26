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
    class="inline-flex items-center rounded bg-bg-muted p-1"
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
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1
                    {selected === option.value
                    ? 'bg-bg-elevated text-fg shadow-sm'
                    : 'text-fg-muted hover:text-fg'}"
            >
                {option.label}
            </a>
        {:else}
            <button
                type="button"
                role="radio"
                aria-checked={selected === option.value}
                class="rounded-md px-3 py-2 text-sm font-medium transition-colors duration-150
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1
                    {selected === option.value
                    ? 'bg-bg-elevated text-fg shadow-sm'
                    : 'text-fg-muted hover:text-fg'}"
                onclick={() => onSelect?.(option.value)}
            >
                {option.label}
            </button>
        {/if}
    {/each}
</div>
