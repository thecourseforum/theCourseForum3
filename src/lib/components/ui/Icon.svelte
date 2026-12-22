<script lang="ts">
    import { icons, type LucideIcon } from "@lucide/svelte";

    let {
        name,
        size = "md",
        class: className = "",
        ariaHidden = true,
    }: {
        name: string;
        size?: "xs" | "sm" | "md" | "lg" | number;
        class?: string;
        ariaHidden?: boolean;
    } = $props();

    const sizeMap: Record<string, number> = {
        xs: 12,
        sm: 16,
        md: 20,
        lg: 24,
    };

    let pixelSize = $derived(typeof size === "number" ? size : sizeMap[size]);

    let IconComponent = $derived(
        (icons as Partial<Record<string, LucideIcon>>)[name] ?? null,
    );
</script>

{#if IconComponent}
    <IconComponent
        size={pixelSize}
        class={className}
        aria-hidden={ariaHidden}
        aria-label={ariaHidden ? undefined : name}
    />
{/if}
