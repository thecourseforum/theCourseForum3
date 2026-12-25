<script lang="ts">
    import ChevronRight from "@lucide/svelte/icons/chevron-right";

    let {
        items,
    }: {
        items: Array<{ label: string; href?: string }>;
    } = $props();
</script>

<nav aria-label="Breadcrumb" class="text-sm">
    <ol class="flex flex-wrap items-center gap-1 list-none p-0 m-0">
        {#each items as item, index (index)}
            <li class="flex items-center gap-1">
                {#if index === items.length - 1}
                    <span
                        class="font-medium text-[var(--fg)]"
                        aria-current="page"
                    >
                        {item.label}
                    </span>
                {:else}
                    <a
                        href={item.href}
                        class="text-[var(--fg-muted)] no-underline transition-colors hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 rounded"
                    >
                        {item.label}
                    </a>
                    <ChevronRight
                        class="w-4 h-4 text-[var(--fg-subtle)] shrink-0"
                        aria-hidden="true"
                    />
                {/if}
            </li>
        {/each}
    </ol>
</nav>
