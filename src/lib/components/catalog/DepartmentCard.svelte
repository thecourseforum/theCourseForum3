<script lang="ts">
    import ArrowRight from "@lucide/svelte/icons/arrow-right";

    let {
        name,
        href,
        code = undefined,
    }: {
        name: string;
        href: string;
        /** Subject mnemonic shown as a code badge before the name (e.g. "CS"). */
        code?: string;
    } = $props();
</script>

<a
    {href}
    class="group flex items-center gap-3 rounded-lg px-4 py-3 text-inherit no-underline transition-colors duration-150 hover:bg-[var(--bg-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
>
    {#if code}
        <span
            class="shrink-0 text-sm font-semibold text-[var(--primary)] tabular-nums"
            >{code}</span
        >
    {/if}
    <span class="flex-1 text-sm font-medium text-[var(--fg)]">{name}</span>
    <ArrowRight
        class="h-4 w-4 shrink-0 text-[var(--fg-subtle)] transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
        aria-hidden="true"
    />
</a>
