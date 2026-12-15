<script lang="ts">
    import type { Snippet } from "svelte";
    import Icon from "$lib/components/ui/Icon.svelte";

    let {
        open = false,
        id,
        title = undefined,
        size = "default",
        closeOnBackdrop = true,
        ariaLabelledBy = undefined,
        header = undefined,
        children = undefined,
        footer = undefined,
        onclose = undefined,
    }: {
        open: boolean;
        id: string;
        title?: string;
        size?: "sm" | "default" | "lg" | "xl" | "full";
        closeOnBackdrop?: boolean;
        ariaLabelledBy?: string;
        header?: Snippet;
        children?: Snippet;
        footer?: Snippet;
        onclose?: () => void;
    } = $props();

    const sizeClasses: Record<string, string> = {
        sm: "max-w-sm",
        default: "max-w-lg",
        lg: "max-w-3xl",
        xl: "max-w-5xl",
        full: "max-w-none m-4 w-[calc(100%-2rem)] h-[calc(100%-2rem)]",
    };

    let dialogSize = $derived(sizeClasses[size]);

    function handleBackdropClick(e: MouseEvent) {
        if (closeOnBackdrop && e.target === e.currentTarget) {
            onclose?.();
        }
    }

    function handleKeydown(e: KeyboardEvent) {
        if (e.key === "Escape") {
            onclose?.();
        }
    }

    let titleId = $derived(ariaLabelledBy ?? `${id}-title`);
</script>

{#if open}
    <div
        {id}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabindex="-1"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm dark:bg-black/70"
        onclick={handleBackdropClick}
        onkeydown={handleKeydown}
    >
        <div
            class="relative flex w-full flex-col rounded-2xl bg-[var(--bg-elevated)] shadow-xl {dialogSize} animate-modal-in max-h-[calc(100vh-4rem)]"
        >
            {#if header}
                <div
                    class="flex items-center justify-between border-b border-[var(--border)] p-6"
                >
                    {@render header()}
                    <button
                        type="button"
                        class="rounded p-1 text-[var(--fg-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--fg)] focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:outline-none"
                        aria-label="Close dialog"
                        onclick={() => onclose?.()}
                    >
                        <Icon name="X" size="md" />
                    </button>
                </div>
            {:else if title}
                <div
                    class="flex items-center justify-between border-b border-[var(--border)] p-6"
                >
                    <h2
                        id={titleId}
                        class="text-lg font-semibold text-[var(--fg)]"
                    >
                        {title}
                    </h2>
                    <button
                        type="button"
                        class="rounded p-1 text-[var(--fg-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--fg)] focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:outline-none"
                        aria-label="Close dialog"
                        onclick={() => onclose?.()}
                    >
                        <Icon name="X" size="md" />
                    </button>
                </div>
            {:else}
                <button
                    type="button"
                    class="absolute top-4 right-4 z-10 rounded p-1 text-[var(--fg-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--fg)] focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:outline-none"
                    aria-label="Close dialog"
                    onclick={() => onclose?.()}
                >
                    <Icon name="X" size="md" />
                </button>
            {/if}

            {#if children}
                <div class="flex-1 overflow-y-auto p-6">
                    {@render children()}
                </div>
            {/if}

            {#if footer}
                <div
                    class="rounded-b-2xl border-t border-[var(--border)] bg-[var(--bg-muted)] p-4 sm:p-6"
                >
                    {@render footer()}
                </div>
            {/if}
        </div>
    </div>
{/if}

<style>
    @keyframes modal-in {
        from {
            opacity: 0;
            transform: scale(0.95);
        }
        to {
            opacity: 1;
            transform: scale(1);
        }
    }

    .animate-modal-in {
        animation: modal-in 200ms ease-out;
    }

    @media (prefers-reduced-motion: reduce) {
        .animate-modal-in {
            animation: none;
        }
    }
</style>
