<script lang="ts">
    import { getRatingColorClass } from "$lib/utils/rating-colors";

    let {
        value,
        label,
        format = "decimal1",
        colorScale = "rating",
        size = "md",
    }: {
        value: number | null;
        label: string;
        format?: "decimal1" | "decimal2";
        colorScale?: "rating" | "difficulty" | "gpa";
        size?: "sm" | "md";
    } = $props();

    let formattedValue = $derived(
        value === null
            ? "—"
            : format === "decimal2"
              ? value.toFixed(2)
              : value.toFixed(1),
    );

    // tcf2 .rating-stat__value is fg/colored when present, but the EMPTY state
    // (—) is --muted (--fg-muted), not --fg-subtle.
    let colorClass = $derived(
        value === null
            ? "text-[var(--fg-muted)]"
            : getRatingColorClass(value, colorScale),
    );

    // tcf2: standalone .rating-stat__value is semibold (text-xl); inside a course/
    // instructor card it's overridden to bold (text-xl). size="sm" == card context.
    let valueSizeClass = $derived(
        size === "sm" ? "text-xl font-bold" : "text-xl font-semibold",
    );

    let labelSizeClass = $derived(
        "text-xs font-medium uppercase tracking-wide",
    );
</script>

<div
    class="px-3 py-2 text-center"
    role="group"
    aria-label="{label}: {formattedValue}"
>
    <div class="{valueSizeClass} {colorClass}">
        {formattedValue}
    </div>
    <div class="{labelSizeClass} text-[var(--fg-muted)]">{label}</div>
</div>
