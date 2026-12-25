<script lang="ts">
    let {
        label,
        value,
        max,
        colorVariant,
        compact = false,
        showBar = true,
    }: {
        label: string;
        value: number | null;
        max: number | null;
        colorVariant: "success" | "warning" | "danger";
        compact?: boolean;
        showBar?: boolean;
    } = $props();

    let fillPercent = $derived(
        value !== null && max
            ? Math.min(100, Math.max(0, (value / max) * 100))
            : 0,
    );

    let fillColorClass = $derived(
        colorVariant === "success"
            ? "bg-green-500"
            : colorVariant === "warning"
              ? "bg-yellow-500"
              : "bg-red-500",
    );
</script>

<div
    class="flex items-center {compact ? 'gap-2' : 'gap-3'}"
    role="group"
    aria-label="{label} rating"
>
    <span
        class="shrink-0 text-[var(--fg-muted)] {compact
            ? 'text-xs w-[88px]'
            : 'text-sm w-[100px]'} truncate"
    >
        {label}
    </span>

    {#if showBar}
        <div
            class="relative flex-1 h-2 rounded-full bg-[var(--bg-muted)]"
            role="progressbar"
            aria-valuenow={value ?? undefined}
            aria-valuemin={0}
            aria-valuemax={max ?? undefined}
            aria-label="{label}: {value !== null
                ? value.toFixed(1)
                : 'N/A'}{max !== null
                ? ` out of ${Number(max.toFixed(1))}`
                : ''}"
        >
            {#if value !== null}
                <div
                    class="absolute inset-y-0 left-0 rounded-full transition-[width] duration-300 motion-reduce:transition-none {fillColorClass}"
                    style="width: {fillPercent}%"
                ></div>
            {/if}
        </div>
    {/if}

    <span
        class="shrink-0 tabular-nums text-right {compact
            ? 'text-sm font-bold w-10'
            : 'text-lg font-bold w-10'} text-[var(--fg)]"
    >
        {#if value !== null}
            {value.toFixed(1)}
        {:else}
            <span class="text-[var(--fg-muted)]">—</span>
        {/if}
    </span>
</div>
