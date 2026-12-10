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
        max: number;
        colorVariant: "success" | "warning" | "danger";
        compact?: boolean;
        showBar?: boolean;
    } = $props();

    let fillPercent = $derived(
        value !== null ? Math.min(100, Math.max(0, (value / max) * 100)) : 0,
    );

    let fillColorClass = $derived(
        colorVariant === "success"
            ? "bg-green-500"
            : colorVariant === "warning"
              ? "bg-yellow-500"
              : "bg-red-500",
    );

    let textColorClass = $derived(
        value === null
            ? "text-[var(--fg-subtle)]"
            : colorVariant === "success"
              ? "text-[var(--success)]"
              : colorVariant === "warning"
                ? "text-[var(--warning)]"
                : "text-[var(--danger)]",
    );
</script>

<div
    class="flex items-center {compact ? 'gap-2' : 'gap-3'}"
    role="group"
    aria-label="{label} rating"
>
    <span
        class="shrink-0 text-[var(--fg-muted)] {compact
            ? 'w-[88px] text-xs'
            : 'w-[100px] text-sm'} truncate"
    >
        {label}
    </span>

    {#if showBar}
        <div
            class="relative h-2 flex-1 rounded-full bg-[var(--bg-muted)]"
            role="progressbar"
            aria-valuenow={value ?? undefined}
            aria-valuemin={0}
            aria-valuemax={max}
            aria-label="{label}: {value !== null
                ? value.toFixed(1)
                : 'N/A'} out of {max}"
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
        class="shrink-0 text-right tabular-nums {compact
            ? 'w-10 text-sm font-bold'
            : 'w-10 text-lg font-bold'} {textColorClass}"
    >
        {#if value !== null}
            {value.toFixed(1)}
        {:else}
            <span class="text-[var(--fg-muted)]">—</span>
        {/if}
    </span>
</div>
