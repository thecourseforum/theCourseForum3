<script lang="ts">
    import { ChevronRight } from "@lucide/svelte";

    let {
        items,
    }: {
        items: Array<{ label: string; href?: string }>;
    } = $props();
</script>

<nav aria-label="Breadcrumb" class="text-sm">
    <ol class="m-0 flex list-none flex-wrap items-center gap-1 p-0">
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
                        class="rounded text-[var(--fg-muted)] no-underline transition-colors hover:text-[var(--fg)] focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:outline-none"
                    >
                        {item.label}
                    </a>
                    <ChevronRight
                        class="h-4 w-4 shrink-0 text-[var(--fg-subtle)]"
                        aria-hidden="true"
                    />
                {/if}
            </li>
        {/each}
    </ol>
</nav>
