<script lang="ts">
    let {
        tabs,
        activeTab,
        onTabChange,
    }: {
        tabs: Array<{ id: string; label: string; count: number }>;
        activeTab: string;
        onTabChange?: (tabId: string) => void;
    } = $props();

    function handleClick(tabId: string) {
        if (tabId !== activeTab) {
            onTabChange?.(tabId);
        }
    }

    function handleKeydown(event: KeyboardEvent, index: number) {
        let nextIndex: number | null = null;
        if (event.key === "ArrowRight") {
            nextIndex = (index + 1) % tabs.length;
        } else if (event.key === "ArrowLeft") {
            nextIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === "Home") {
            nextIndex = 0;
        } else if (event.key === "End") {
            nextIndex = tabs.length - 1;
        }
        if (nextIndex !== null) {
            event.preventDefault();
            const nextTab = tabs[nextIndex];
            onTabChange?.(nextTab.id);
            const el = (
                event.currentTarget as HTMLElement
            ).parentElement?.querySelectorAll<HTMLButtonElement>(
                '[role="tab"]',
            )[nextIndex];
            el?.focus();
        }
    }
</script>

<nav aria-label="Search result categories">
    <div
        role="tablist"
        aria-label="Search results"
        class="flex flex-nowrap gap-2 overflow-x-auto mb-6"
    >
        {#each tabs as tab, i (tab.id)}
            <button
                role="tab"
                id="tab-{tab.id}"
                aria-selected={tab.id === activeTab}
                aria-controls="tabpanel-{tab.id}"
                tabindex={tab.id === activeTab ? 0 : -1}
                class="inline-flex shrink-0 items-center gap-2 rounded-lg border bg-bg-elevated px-4 py-2 text-sm font-medium whitespace-nowrap transition-[color,border-color,background-color] duration-150
                    {tab.id === activeTab
                    ? 'border-primary text-primary bg-blue-50 dark:bg-blue-900/10'
                    : 'border-border text-fg-muted hover:text-fg hover:border-fg-subtle'}
                    cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                onclick={() => handleClick(tab.id)}
                onkeydown={(e) => handleKeydown(e, i)}
            >
                <span>{tab.label}</span>
                <span
                    class="inline-flex items-center justify-center min-w-[1.5rem] h-6 px-1.5 text-xs font-semibold rounded-full bg-bg-muted text-fg"
                    aria-label="{tab.count} results"
                >
                    {tab.count.toLocaleString()}
                </span>
            </button>
        {/each}
    </div>
</nav>
