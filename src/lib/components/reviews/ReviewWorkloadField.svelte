<script lang="ts">
    let {
        name,
        label,
        value = 0,
        min = 0,
        max = 20,
        step = 1,
        onChange = undefined,
    }: {
        name: string;
        label: string;
        value?: number;
        min?: number;
        max?: number;
        step?: number;
        onChange?: (name: string, value: number) => void;
    } = $props();

    function handleInput(e: Event) {
        const target = e.target as HTMLInputElement;
        const numValue = parseFloat(target.value);
        if (!isNaN(numValue) && onChange) {
            onChange(name, numValue);
        }
    }
</script>

<div class="flex flex-col gap-1.5">
    <label for="workload-{name}" class="text-sm font-medium text-[var(--fg)]">
        {label}
    </label>
    <div class="relative">
        <input
            id="workload-{name}"
            type="number"
            {name}
            value={value ?? 0}
            {min}
            {max}
            {step}
            placeholder="0"
            oninput={handleInput}
            class="h-10 w-full rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-3 pr-16 text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus-visible:border-[var(--ring)] focus-visible:ring-3 focus-visible:ring-[var(--ring)]/15 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            aria-describedby="workload-{name}-hint"
        />
        <span
            id="workload-{name}-hint"
            class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-[var(--fg-muted)]"
        >
            hrs
        </span>
    </div>
</div>
