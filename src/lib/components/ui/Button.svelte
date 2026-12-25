<script lang="ts">
    import type { Snippet } from "svelte";
    import Icon from "./Icon.svelte";
    import LoaderCircle from "@lucide/svelte/icons/loader-circle";

    let {
        variant = "primary",
        size = "md",
        href,
        disabled = false,
        loading = false,
        fullWidth = false,
        iconOnly = false,
        type = "button",
        class: className = "",
        onclick,
        children,
        "aria-label": ariaLabel,
    }: {
        variant?:
            | "primary"
            | "secondary"
            | "ghost"
            | "accent"
            | "danger"
            | "link";
        size?: "sm" | "md" | "lg" | "xl";
        href?: string;
        disabled?: boolean;
        loading?: boolean;
        fullWidth?: boolean;
        iconOnly?: boolean;
        type?: "button" | "submit" | "reset";
        class?: string;
        onclick?: (e: MouseEvent) => void;
        children?: Snippet;
        "aria-label"?: string;
    } = $props();

    const sizeClasses: Record<string, string> = {
        sm: "h-8 px-3 text-sm gap-1.5",
        md: "h-10 px-4 text-sm gap-2",
        lg: "h-12 px-6 text-base gap-2",
        xl: "h-14 px-8 text-lg gap-2.5",
    };

    const iconOnlySizeClasses: Record<string, string> = {
        sm: "h-8 w-8 text-sm",
        md: "h-10 w-10 text-sm",
        lg: "h-12 w-12 text-base",
        xl: "h-14 w-14 text-lg",
    };

    const variantClasses: Record<string, string> = {
        primary:
            "bg-[var(--primary)] text-white hover:bg-blue-600 dark:hover:bg-blue-700",
        secondary:
            "bg-transparent border border-[var(--border)] text-[var(--fg)] hover:bg-[var(--bg-hover)]",
        ghost: "bg-transparent text-[var(--fg)] hover:bg-[var(--bg-hover)]",
        accent: "bg-[var(--accent)] text-white hover:bg-orange-600 dark:hover:bg-orange-600",
        danger: "bg-red-600 text-white hover:bg-red-500 dark:hover:bg-red-500",
        link: "bg-transparent text-[var(--primary)] hover:underline px-0 h-auto",
    };

    let classes = $derived(
        [
            "inline-flex items-center justify-center font-medium rounded transition-all duration-150",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2",
            iconOnly ? iconOnlySizeClasses[size] : sizeClasses[size],
            variantClasses[variant],
            fullWidth ? "w-full" : "",
            disabled || loading ? "opacity-50 pointer-events-none" : "",
            className,
        ]
            .filter(Boolean)
            .join(" "),
    );
</script>

{#if href && !disabled}
    <a {href} class={classes} aria-label={ariaLabel}>
        {#if loading}
            <Icon
                icon={LoaderCircle}
                size={size === "sm" ? "xs" : "sm"}
                class="animate-spin"
            />
        {/if}
        {#if children}
            {@render children()}
        {/if}
    </a>
{:else}
    <button
        {type}
        {disabled}
        class={classes}
        aria-label={ariaLabel}
        aria-disabled={disabled || loading}
        {onclick}
    >
        {#if loading}
            <Icon
                icon={LoaderCircle}
                size={size === "sm" ? "xs" : "sm"}
                class="animate-spin"
            />
        {/if}
        {#if children}
            {@render children()}
        {/if}
    </button>
{/if}
