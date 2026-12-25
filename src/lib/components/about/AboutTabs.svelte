<script lang="ts">
    import Icon from "$lib/components/ui/Icon.svelte";
    import BookOpen from "@lucide/svelte/icons/book-open";
    import GraduationCap from "@lucide/svelte/icons/graduation-cap";
    import Heart from "@lucide/svelte/icons/heart";
    import Users from "@lucide/svelte/icons/users";

    let {
        activeTab = "history",
        onTabChange,
    }: {
        activeTab: "history" | "team" | "contributors" | "sponsors";
        onTabChange: (tab: string) => void;
    } = $props();

    const tabs = [
        { id: "history", label: "History", icon: BookOpen },
        { id: "team", label: "Current Team", icon: Users },
        {
            id: "contributors",
            label: "Past Contributors",
            icon: GraduationCap,
        },
        { id: "sponsors", label: "Sponsors", icon: Heart },
    ] as const;
</script>

<div
    aria-label="About page sections"
    role="tablist"
    class="flex flex-wrap gap-1 rounded-xl bg-[var(--bg-muted)] p-1"
>
    {#each tabs as tab (tab.id)}
        <button
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls="panel-{tab.id}"
            id="tab-{tab.id}"
            class="inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors duration-150
                {activeTab === tab.id
                ? 'bg-[var(--bg-elevated)] text-[var(--fg)] shadow-sm'
                : 'text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg-hover)]'}
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
            onclick={() => onTabChange(tab.id)}
        >
            <Icon icon={tab.icon} size="sm" />
            <span>{tab.label}</span>
        </button>
    {/each}
</div>
