<script lang="ts">
    import type { Snippet } from "svelte";
    import Icon from "./Icon.svelte";
    import EllipsisVertical from "@lucide/svelte/icons/ellipsis-vertical";

    let {
        id,
        align = "left",
        open = $bindable(false),
        triggerAriaLabel = "Toggle menu",
        trigger,
        children,
    }: {
        id: string;
        align?: "left" | "right";
        open?: boolean;
        triggerAriaLabel?: string;
        trigger?: Snippet;
        children?: Snippet;
    } = $props();

    function toggle() {
        open = !open;
    }

    function close() {
        open = false;
    }

    function handleKeydown(e: KeyboardEvent) {
        if (e.key === "Escape") {
            close();
        }
    }

    function handleClickOutside(e: MouseEvent) {
        const target = e.target as HTMLElement;
        const container = document.getElementById(`dropdown-container-${id}`);
        if (container && !container.contains(target)) {
            close();
        }
    }

    $effect(() => {
        if (open) {
            document.addEventListener("click", handleClickOutside, true);
            document.addEventListener("keydown", handleKeydown);
        }
        return () => {
            document.removeEventListener("click", handleClickOutside, true);
            document.removeEventListener("keydown", handleKeydown);
        };
    });
</script>

<div id="dropdown-container-{id}" class="relative inline-block">
    <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="dropdown-menu-{id}"
        aria-label={triggerAriaLabel}
        onclick={toggle}
        class="inline-flex items-center justify-center rounded p-2 text-[var(--fg-muted)] hover:bg-[var(--bg-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 transition-colors duration-150"
    >
        {#if trigger}
            {@render trigger()}
        {:else}
            <Icon icon={EllipsisVertical} size="sm" />
        {/if}
    </button>

    {#if open}
        <div
            id="dropdown-menu-{id}"
            role="menu"
            class="absolute top-full mt-1 min-w-48 p-1 bg-[var(--bg-elevated)] border border-[var(--border)] rounded shadow-lg z-100 {align ===
            'right'
                ? 'right-0'
                : 'left-0'}"
        >
            {#if children}
                {@render children()}
            {/if}
        </div>
    {/if}
</div>
