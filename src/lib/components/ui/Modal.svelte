<script lang="ts">
    import type { Snippet } from "svelte";
    import Icon from "$lib/components/ui/Icon.svelte";
    import X from "@lucide/svelte/icons/x";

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

    function handleKeydown(e: KeyboardEvent & { currentTarget: HTMLElement }) {
        if (e.key === "Escape") {
            onclose?.();
        } else if (e.key === "Tab") {
            keepFocusInside(e);
        }
    }

    function keepFocusInside(
        e: KeyboardEvent & { currentTarget: HTMLElement },
    ) {
        const focusable = e.currentTarget.querySelectorAll<HTMLElement>(
            "a[href], button:enabled, input:enabled, select:enabled, textarea:enabled",
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const onDialog = e.target === e.currentTarget;

        if (e.shiftKey && (onDialog || e.target === first)) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && (onDialog || e.target === last)) {
            e.preventDefault();
            first.focus();
        }
    }

    function manageFocus(dialog: HTMLElement) {
        const opener = document.activeElement;
        dialog.focus();
        return () => {
            if (opener instanceof HTMLElement) opener.focus();
        };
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
        class="fixed inset-0 z-300 flex items-center justify-center bg-black/50 backdrop-blur-sm dark:bg-black/70 outline-none"
        {@attach manageFocus}
        onclick={handleBackdropClick}
        onkeydown={handleKeydown}
    >
        <div
            class="relative flex flex-col bg-[var(--bg-elevated)] rounded-2xl shadow-xl w-full {dialogSize} max-h-[calc(100vh-4rem)] animate-modal-in"
        >
            {#if header}
                <div
                    class="flex items-center justify-between p-6 border-b border-[var(--border)]"
                >
                    {@render header()}
                    <button
                        type="button"
                        class="p-1 rounded text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 transition-colors"
                        aria-label="Close dialog"
                        onclick={() => onclose?.()}
                    >
                        <Icon icon={X} size="md" />
                    </button>
                </div>
            {:else if title}
                <div
                    class="flex items-center justify-between p-6 border-b border-[var(--border)]"
                >
                    <h2
                        id={titleId}
                        class="text-lg font-semibold text-[var(--fg)]"
                    >
                        {title}
                    </h2>
                    <button
                        type="button"
                        class="p-1 rounded text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 transition-colors"
                        aria-label="Close dialog"
                        onclick={() => onclose?.()}
                    >
                        <Icon icon={X} size="md" />
                    </button>
                </div>
            {:else}
                <button
                    type="button"
                    class="absolute top-4 right-4 p-1 rounded text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 transition-colors z-10"
                    aria-label="Close dialog"
                    onclick={() => onclose?.()}
                >
                    <Icon icon={X} size="md" />
                </button>
            {/if}

            {#if children}
                <div class="p-6 overflow-y-auto flex-1">
                    {@render children()}
                </div>
            {/if}

            {#if footer}
                <div
                    class="p-4 sm:p-6 bg-[var(--bg-muted)] border-t border-[var(--border)] rounded-b-2xl"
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
