<script lang="ts">
    import type { HTMLInputAttributes } from "svelte/elements";
    import type { Snippet } from "svelte";
    import Field from "./Field.svelte";

    type AutoComplete = HTMLInputAttributes["autocomplete"];
    type InputMode = HTMLInputAttributes["inputmode"];

    interface FormFieldControlProps {
        id: string;
        invalid: boolean;
        describedBy?: string;
        controlClass: string;
    }

    interface SelectOption {
        value: string | number;
        label: string;
        disabled?: boolean;
    }

    let {
        children: customControl,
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
        as = "input",
        type = "text",
        name = undefined,
        value = $bindable(undefined),
        placeholder = undefined,
        autocomplete = undefined,
        inputmode = undefined,
        pattern = undefined,
        disabled = false,
        rows = 4,
        inputClass = "",
        options = [],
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
        as?: "input" | "textarea" | "select";
        type?: string;
        name?: string;
        value?: string | number;
        placeholder?: string;
        autocomplete?: AutoComplete;
        inputmode?: InputMode;
        pattern?: string;
        disabled?: boolean;
        rows?: number;
        inputClass?: string;
        options?: SelectOption[];
        children?: Snippet<[FormFieldControlProps]>;
    } = $props();

    const baseControlClass =
        "block w-full rounded-lg border px-3 py-2 text-sm transition-colors focus:outline-none focus:ring-2";

    let hasError = $derived(invalid || !!error);
    let resolvedInputClass = $derived(
        [
            baseControlClass,
            "border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] placeholder:text-[var(--fg-subtle)]",
            hasError
                ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                : "focus:border-[var(--primary)] focus:ring-[var(--ring)]",
            disabled ? "cursor-not-allowed opacity-60" : "",
            inputClass,
        ]
            .filter(Boolean)
            .join(" "),
    );
</script>

<Field
    {id}
    {label}
    {required}
    {error}
    {hint}
    {invalid}
    {describedBy}
    {labelClass}
    {contentClass}
    {controlClass}
>
    {#snippet children(fieldProps)}
        {#if customControl}
            {@render customControl(fieldProps)}
        {:else if as === "textarea"}
            <textarea
                id={fieldProps.id}
                {name}
                {placeholder}
                {autocomplete}
                {required}
                {disabled}
                {rows}
                aria-invalid={fieldProps.invalid}
                aria-describedby={fieldProps.describedBy}
                class={resolvedInputClass}
                {value}
            ></textarea>
        {:else if as === "select"}
            <select
                id={fieldProps.id}
                {name}
                {required}
                {disabled}
                aria-invalid={fieldProps.invalid}
                aria-describedby={fieldProps.describedBy}
                class={resolvedInputClass}
                bind:value
            >
                {#if placeholder}
                    <option value="" disabled={required} hidden={required}>
                        {placeholder}
                    </option>
                {/if}
                {#each options as option, i (i)}
                    <option value={option.value} disabled={option.disabled}>
                        {option.label}
                    </option>
                {/each}
            </select>
        {:else}
            <input
                id={fieldProps.id}
                {type}
                {name}
                bind:value
                {placeholder}
                {autocomplete}
                {inputmode}
                {pattern}
                {required}
                {disabled}
                aria-invalid={fieldProps.invalid}
                aria-describedby={fieldProps.describedBy}
                class={resolvedInputClass}
            />
        {/if}
    {/snippet}
</Field>
