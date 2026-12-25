<script lang="ts">
    import Icon from "$lib/components/ui/Icon.svelte";
    import type { LucideIcon } from "@lucide/svelte";
    import CircleCheck from "@lucide/svelte/icons/circle-check";
    import CircleX from "@lucide/svelte/icons/circle-x";
    import Info from "@lucide/svelte/icons/info";
    import TriangleExclamationPoint from "@lucide/svelte/icons/triangle-exclamation-point";
    import X from "@lucide/svelte/icons/x";

    let {
        variant = "info",
        title = undefined,
        description,
        dismissible = false,
    }: {
        variant?: "info" | "success" | "warning" | "danger";
        title?: string;
        description: string;
        dismissible?: boolean;
    } = $props();

    let dismissed = $state(false);

    const variantStyles: Record<
        string,
        { container: string; icon: string; iconComponent: LucideIcon }
    > = {
        info: {
            container:
                "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
            icon: "text-blue-500 dark:text-blue-400",
            iconComponent: Info,
        },
        success: {
            container:
                "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300",
            icon: "text-green-500 dark:text-green-400",
            iconComponent: CircleCheck,
        },
        warning: {
            container:
                "bg-yellow-50 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300",
            icon: "text-yellow-500 dark:text-yellow-400",
            iconComponent: TriangleExclamationPoint,
        },
        danger: {
            container:
                "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
            icon: "text-red-500 dark:text-red-400",
            iconComponent: CircleX,
        },
    };

    let styles = $derived(variantStyles[variant]);
</script>

{#if !dismissed}
    <div role="alert" class="flex gap-3 p-4 rounded-lg {styles.container}">
        <div class="shrink-0 {styles.icon}">
            <Icon icon={styles.iconComponent} size={20} />
        </div>
        <div class="flex-1 min-w-0">
            {#if title}
                <p class="text-sm font-semibold">{title}</p>
            {/if}
            <p class="text-sm" class:mt-1={!!title}>{description}</p>
        </div>
        {#if dismissible}
            <button
                type="button"
                class="shrink-0 p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
                aria-label="Dismiss alert"
                onclick={() => (dismissed = true)}
            >
                <Icon icon={X} size={16} />
            </button>
        {/if}
    </div>
{/if}
