<script lang="ts">
    import type { LucideIcon } from "@lucide/svelte";

    let {
        icon: IconComponent,
        size = "md",
        class: className = "",
        label,
    }: {
        icon: LucideIcon;
        size?: "xs" | "sm" | "md" | "lg" | number;
        class?: string;
        /** Accessible name. Leave unset for decorative icons, which are hidden from screen readers. */
        label?: string;
    } = $props();

    const sizeMap: Record<string, number> = {
        xs: 12,
        sm: 16,
        md: 20,
        lg: 24,
    };

    let pixelSize = $derived(typeof size === "number" ? size : sizeMap[size]);
</script>

<IconComponent
    size={pixelSize}
    class={className}
    role={label ? "img" : undefined}
    aria-hidden={label ? undefined : true}
    aria-label={label}
/>
