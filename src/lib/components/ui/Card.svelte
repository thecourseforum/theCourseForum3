<script lang="ts">
    let {
        as = "div",
        padding = "md",
        shadow = false,
        class: className = "",
        children,
        ...restProps
    }: {
        as?: "div" | "section" | "article";
        padding?: "none" | "sm" | "md" | "lg";
        shadow?: boolean;
        class?: string;
        children: import("svelte").Snippet;
    } & Record<string, unknown> = $props();

    const paddingClasses: Record<"none" | "sm" | "md" | "lg", string> = {
        none: "",
        sm: "p-4",
        md: "p-6",
        lg: "p-8",
    };

    let classes = $derived(
        [
            "rounded-2xl border border-border bg-bg-elevated",
            paddingClasses[padding],
            shadow ? "shadow-sm" : "",
            className,
        ]
            .filter(Boolean)
            .join(" "),
    );
</script>

<svelte:element this={as} class={classes} {...restProps}>
    {@render children()}
</svelte:element>
