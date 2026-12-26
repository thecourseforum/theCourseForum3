<script lang="ts">
    import Icon, { type IconName } from "$lib/components/ui/Icon.svelte";

    let {
        href,
        icon,
        title,
        description,
        requiresAuth = false,
        loginMessage = "Sign in to access this feature",
    }: {
        href: string;
        icon: "search" | "calendar" | "edit";
        title: string;
        description: string;
        requiresAuth?: boolean;
        loginMessage?: string;
    } = $props();

    const iconNameMap: Record<typeof icon, IconName> = {
        search: "Search",
        calendar: "Calendar",
        edit: "PenLine",
    };

    let iconName = $derived(iconNameMap[icon]);
</script>

<a
    {href}
    class="group relative flex flex-col items-center gap-3 rounded-xl border border-border bg-bg-elevated px-6 py-10 text-center no-underline transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-fg-subtle hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    aria-label={title}
>
    <div
        class="mb-3 flex h-16 w-16 items-center justify-center rounded-xl bg-blue-100 text-primary dark:bg-[rgba(59,130,246,0.2)]"
    >
        <Icon name={iconName} size="lg" ariaHidden={true} />
    </div>

    <h3 class="text-xl font-semibold text-fg">{title}</h3>

    <p class="text-sm leading-relaxed text-fg-muted">{description}</p>

    {#if requiresAuth}
        <span
            class="mt-auto inline-flex items-center gap-1 text-xs font-medium text-fg-subtle"
            aria-label={loginMessage}
        >
            <Icon name="Lock" size="xs" ariaHidden={true} />
            {loginMessage}
        </span>
    {/if}
</a>
