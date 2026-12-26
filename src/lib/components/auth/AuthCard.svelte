<script lang="ts">
    import type { Snippet } from "svelte";
    import Card from "$lib/components/ui/Card.svelte";

    let {
        title,
        description = undefined,
        maxWidth = "sm",
        centered = true,
        children,
        status = undefined,
        footer = undefined,
    }: {
        title: string;
        description?: string;
        maxWidth?: "sm" | "md";
        centered?: boolean;
        children: Snippet;
        status?: Snippet;
        footer?: Snippet;
    } = $props();

    const widthClasses: Record<"sm" | "md", string> = {
        sm: "max-w-md",
        md: "max-w-2xl",
    };

    let outerClass = $derived(
        centered
            ? "flex min-h-[70vh] items-center justify-center px-4"
            : "px-4 py-10",
    );
</script>

<div class={outerClass}>
    <Card class={`w-full ${widthClasses[maxWidth]}`} padding="lg" shadow>
        <div class="space-y-6">
            <header class="space-y-1">
                <h1 class="text-2xl font-bold text-fg">{title}</h1>
                {#if description}
                    <p class="text-sm text-fg-muted">{description}</p>
                {/if}
            </header>

            {#if status}
                <div>
                    {@render status()}
                </div>
            {/if}

            <div>
                {@render children()}
            </div>

            {#if footer}
                <footer class="text-sm text-fg-muted">
                    {@render footer()}
                </footer>
            {/if}
        </div>
    </Card>
</div>
