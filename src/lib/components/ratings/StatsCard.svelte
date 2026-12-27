<script lang="ts">
    import Card from "$lib/components/ui/Card.svelte";
    import {
        getRatingColorClass,
        type RatingScale,
    } from "$lib/utils/rating-colors";

    let {
        value = null,
        label,
        format = "decimal1",
        colorScale = "rating",
    }: {
        value: number | null;
        label: string;
        format: "decimal1" | "decimal2";
        colorScale: RatingScale;
    } = $props();

    let formattedValue = $derived(
        value === null
            ? "--"
            : format === "decimal1"
              ? value.toFixed(1)
              : value.toFixed(2),
    );

    let colorClass = $derived(getRatingColorClass(value, colorScale));
</script>

<Card
    class="flex flex-col items-center justify-center gap-1 text-center"
    shadow={false}
    role="group"
    aria-label={`${label}: ${formattedValue}`}
>
    <span
        class="whitespace-nowrap text-3xl font-bold tabular-nums sm:text-4xl {colorClass}"
    >
        {formattedValue}
    </span>
    <span class="text-sm font-medium text-[var(--fg-muted)]">
        {label}
    </span>
</Card>
