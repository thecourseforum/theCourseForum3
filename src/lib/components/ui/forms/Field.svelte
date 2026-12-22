<script lang="ts">
    import type { Snippet } from "svelte";

    let {
        id,
        label,
        required = false,
        error = undefined,
        hint = undefined,
        invalid = false,
        describedBy = undefined,
        labelClass = "",
        contentClass = "",
        controlClass = "",
        children,
        hintSlot = undefined,
        errorSlot = undefined,
        labelExtra = undefined,
    }: {
        id: string;
        label: string;
        required?: boolean;
        error?: string;
        hint?: string;
        invalid?: boolean;
        describedBy?: string;
        labelClass?: string;
        contentClass?: string;
        controlClass?: string;
        children: Snippet<
            [
                {
                    id: string;
                    invalid: boolean;
                    describedBy?: string;
                    controlClass: string;
                },
            ]
        >;
        hintSlot?: Snippet;
        errorSlot?: Snippet;
        labelExtra?: Snippet;
    } = $props();

    let hintId = $derived(hint || hintSlot ? `${id}-hint` : undefined);
    let errorId = $derived(error || errorSlot ? `${id}-error` : undefined);
    let ariaInvalid = $derived(invalid || !!error);
    let describedByValue = $derived.by(() => {
        const ids = [describedBy, hintId, errorId].filter(Boolean);
        return ids.length > 0 ? ids.join(" ") : undefined;
    });
</script>

<div class="space-y-1.5 {contentClass}">
    <div class="flex items-center justify-between gap-3">
        <label
            for={id}
            class="block text-sm font-medium text-[var(--fg)] {labelClass}"
        >
            {label}
            {#if required}
                <span class="text-[var(--danger)]" aria-hidden="true"> *</span>
            {/if}
        </label>
        {#if labelExtra}
            <div class="shrink-0 text-sm">
                {@render labelExtra()}
            </div>
        {/if}
    </div>

    <div class={controlClass}>
        {@render children({
            id,
            invalid: ariaInvalid,
            describedBy: describedByValue,
            controlClass,
        })}
    </div>

    {#if hintSlot || hint}
        <div id={hintId} class="text-sm text-[var(--fg-muted)]">
            {#if hintSlot}
                {@render hintSlot()}
            {:else if hint}
                {hint}
            {/if}
        </div>
    {/if}

    {#if errorSlot || error}
        <div id={errorId} class="text-sm text-[var(--danger)]" role="alert">
            {#if errorSlot}
                {@render errorSlot()}
            {:else if error}
                {error}
            {/if}
        </div>
    {/if}
</div>
