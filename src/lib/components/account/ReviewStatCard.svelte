<script lang="ts">
    let {
        label,
        value,
    }: {
        label: string;
        value: string | number;
    } = $props();
</script>

<div
    class="flex flex-col items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 text-center shadow-sm"
>
    <span class="text-2xl font-semibold text-[var(--fg)]" aria-hidden="true">
        {value}
    </span>
    <span class="text-sm text-[var(--fg-muted)]">{label}</span>
    <span class="sr-only">{label}: {value}</span>
</div>
