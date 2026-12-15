<script lang="ts">
    import Icon from "$lib/components/ui/Icon.svelte";

    let {
        activeTab = "history",
        onTabChange,
    }: {
        activeTab: "history" | "team" | "contributors" | "sponsors";
        onTabChange: (tab: string) => void;
    } = $props();

    const tabs = [
        { id: "history", label: "History", icon: "book-open" },
        { id: "team", label: "Current Team", icon: "users" },
        {
            id: "contributors",
            label: "Past Contributors",
            icon: "graduation-cap",
        },
        { id: "sponsors", label: "Sponsors", icon: "heart" },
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
                : 'text-[var(--fg-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--fg)]'}
                focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:outline-none"
            onclick={() => onTabChange(tab.id)}
        >
            <Icon name={tab.icon} size="sm" ariaHidden={true} />
            <span>{tab.label}</span>
        </button>
    {/each}
</div>
