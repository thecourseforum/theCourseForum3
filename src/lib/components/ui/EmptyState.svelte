<script lang="ts">
    import Icon from "$lib/components/ui/Icon.svelte";
    import Button from "$lib/components/ui/Button.svelte";
    import type { LucideIcon } from "@lucide/svelte";

    let {
        title,
        description,
        icon,
        actionLabel,
        actionHref,
    }: {
        title: string;
        description?: string;
        icon?: LucideIcon;
        actionLabel?: string;
        actionHref?: string;
    } = $props();
</script>

<div
    class="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border)] px-6 py-16 text-center"
    role="status"
>
    {#if icon}
        <div class="mb-4 text-[var(--fg-subtle)]">
            <Icon {icon} size={48} />
        </div>
    {/if}

    <h3 class="text-lg font-semibold text-[var(--fg)]">{title}</h3>

    {#if description}
        <p class="mt-2 max-w-md text-sm text-[var(--fg-muted)]">
            {description}
        </p>
    {/if}

    {#if actionLabel && actionHref}
        <div class="mt-6">
            <Button variant="primary" size="md" href={actionHref}
                >{actionLabel}</Button
            >
        </div>
    {/if}
</div>
