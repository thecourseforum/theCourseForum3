<script lang="ts">
    let {
        name,
        label,
        value = undefined,
        disabled = false,
        onChange,
    }: {
        name: string;
        label: string;
        value?: number;
        disabled?: boolean;
        onChange?: (name: string, value: number) => void;
    } = $props();

    let localSelection = $state<number | undefined>(undefined);
    let selected = $derived(localSelection ?? value);

    function handleSelect(rating: number) {
        if (disabled) return;
        localSelection = rating;
        onChange?.(name, rating);
    }
</script>

<fieldset
    class="flex items-center gap-3"
    aria-label="{label} rating"
    {disabled}
>
    <legend class="w-28 shrink-0 text-sm font-medium text-[var(--fg)]">
        {label}
    </legend>
    <div
        class="flex gap-1.5"
        role="radiogroup"
        aria-label="{label} rating from 1 to 5"
    >
        {#each [1, 2, 3, 4, 5] as rating (rating)}
            <button
                type="button"
                role="radio"
                aria-checked={selected === rating}
                aria-label="{rating} out of 5"
                class="
                    size-9 rounded-full text-sm font-medium
                    transition-colors duration-150
                    focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:outline-none
                    {selected === rating
                    ? 'bg-[var(--primary)] text-white dark:bg-blue-600 dark:text-white'
                    : 'bg-[var(--bg-muted)] text-[var(--fg-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--fg)]'}
                    {disabled
                    ? 'cursor-not-allowed opacity-50'
                    : 'cursor-pointer'}
                "
                onclick={() => handleSelect(rating)}
                {disabled}
            >
                {rating}
            </button>
        {/each}
    </div>
</fieldset>
