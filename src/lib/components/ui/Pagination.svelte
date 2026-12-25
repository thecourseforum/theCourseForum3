<script lang="ts">
    import ChevronLeft from "@lucide/svelte/icons/chevron-left";
    import ChevronRight from "@lucide/svelte/icons/chevron-right";
    import ChevronsLeft from "@lucide/svelte/icons/chevrons-left";
    import ChevronsRight from "@lucide/svelte/icons/chevrons-right";
    import { SvelteURLSearchParams } from "svelte/reactivity";

    let {
        currentPage,
        totalPages,
        baseHref,
        anchor = "",
        ariaLabel,
        onPageChange,
    }: {
        currentPage: number;
        totalPages: number;
        /** Base path (e.g. "/courses") or full path with existing query string (e.g. "/courses?sort=rating"). The page param is merged/replaced. */
        baseHref: string;
        anchor?: string;
        ariaLabel: string;
        /** Optional callback. When omitted, links navigate via native anchor hrefs. When provided, preventDefault stops navigation and the callback handles the page change. */
        onPageChange?: (page: number) => void;
    } = $props();

    /**
     * Generates page numbers with ellipsis placeholders.
     * Shows first/last page always, current +/- 2, and ellipsis for gaps.
     */
    const pageNumbers = $derived.by(() => {
        if (totalPages <= 1) return [];

        const pages: (number | "ellipsis-start" | "ellipsis-end")[] = [];

        pages.push(1);

        if (currentPage > 4) {
            pages.push("ellipsis-start");
        }

        const startPage = Math.max(2, currentPage - 2);
        const endPage = Math.min(totalPages - 1, currentPage + 2);

        for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
        }

        if (currentPage < totalPages - 3) {
            pages.push("ellipsis-end");
        }

        if (totalPages > 1) {
            pages.push(totalPages);
        }

        return pages;
    });

    const hasPrevious = $derived(currentPage > 1);
    const hasNext = $derived(currentPage < totalPages);

    /**
     * Builds href preserving existing query params from baseHref and replacing/adding the page param.
     */
    function buildHref(pageNum: number): string {
        // Split baseHref into path and query string
        const [path, queryString] = baseHref.split("?");
        const params = new SvelteURLSearchParams(queryString ?? "");
        // Replace/add page param
        params.set("page", String(pageNum));
        const url = `${path}?${params.toString()}`;
        return anchor ? `${url}#${anchor}` : url;
    }

    function handlePageClick(event: MouseEvent, pageNum: number) {
        if (
            onPageChange &&
            pageNum !== currentPage &&
            pageNum >= 1 &&
            pageNum <= totalPages
        ) {
            event.preventDefault();
            onPageChange(pageNum);
        }
    }
</script>

{#if totalPages > 1}
    <nav class="flex items-center gap-1" aria-label={ariaLabel}>
        <!-- First Page -->
        <a
            href={hasPrevious ? buildHref(1) : undefined}
            class="flex min-w-8 h-8 items-center justify-center gap-1 rounded px-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2
                {hasPrevious
                ? 'text-[var(--fg-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--fg)] cursor-pointer'
                : 'text-[var(--fg-subtle)] pointer-events-none opacity-50'}"
            aria-label="Go to first page"
            aria-disabled={!hasPrevious}
            onclick={(e: MouseEvent) => handlePageClick(e, 1)}
            tabindex={hasPrevious ? 0 : -1}
        >
            <ChevronsLeft class="w-4 h-4" />
            <span class="hidden sm:inline">First</span>
        </a>

        <!-- Previous Page -->
        <a
            href={hasPrevious ? buildHref(currentPage - 1) : undefined}
            class="flex min-w-8 h-8 items-center justify-center gap-1 rounded px-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2
                {hasPrevious
                ? 'text-[var(--fg-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--fg)] cursor-pointer'
                : 'text-[var(--fg-subtle)] pointer-events-none opacity-50'}"
            aria-label="Go to previous page"
            aria-disabled={!hasPrevious}
            onclick={(e: MouseEvent) => handlePageClick(e, currentPage - 1)}
            tabindex={hasPrevious ? 0 : -1}
        >
            <ChevronLeft class="w-4 h-4" />
            <span class="hidden sm:inline">Prev</span>
        </a>

        <!-- Page Numbers -->
        {#each pageNumbers as pageNum (pageNum)}
            {#if pageNum === "ellipsis-start" || pageNum === "ellipsis-end"}
                <span
                    class="flex min-w-8 h-8 items-center justify-center px-1 text-sm text-[var(--fg-subtle)]"
                    aria-hidden="true">&hellip;</span
                >
            {:else if pageNum === currentPage}
                <span
                    class="flex min-w-8 h-8 items-center justify-center rounded bg-[var(--primary)] px-2 text-sm font-medium text-white"
                    aria-current="page"
                >
                    {pageNum}
                </span>
            {:else}
                <a
                    href={buildHref(pageNum)}
                    class="flex min-w-8 h-8 items-center justify-center rounded px-2 text-sm font-medium text-[var(--primary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
                    aria-label="Go to page {pageNum}"
                    onclick={(e: MouseEvent) => handlePageClick(e, pageNum)}
                >
                    {pageNum}
                </a>
            {/if}
        {/each}

        <!-- Next Page -->
        <a
            href={hasNext ? buildHref(currentPage + 1) : undefined}
            class="flex min-w-8 h-8 items-center justify-center gap-1 rounded px-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2
                {hasNext
                ? 'text-[var(--fg-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--fg)] cursor-pointer'
                : 'text-[var(--fg-subtle)] pointer-events-none opacity-50'}"
            aria-label="Go to next page"
            aria-disabled={!hasNext}
            onclick={(e: MouseEvent) => handlePageClick(e, currentPage + 1)}
            tabindex={hasNext ? 0 : -1}
        >
            <span class="hidden sm:inline">Next</span>
            <ChevronRight class="w-4 h-4" />
        </a>

        <!-- Last Page -->
        <a
            href={hasNext ? buildHref(totalPages) : undefined}
            class="flex min-w-8 h-8 items-center justify-center gap-1 rounded px-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2
                {hasNext
                ? 'text-[var(--fg-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--fg)] cursor-pointer'
                : 'text-[var(--fg-subtle)] pointer-events-none opacity-50'}"
            aria-label="Go to last page"
            aria-disabled={!hasNext}
            onclick={(e: MouseEvent) => handlePageClick(e, totalPages)}
            tabindex={hasNext ? 0 : -1}
        >
            <span class="hidden sm:inline">Last</span>
            <ChevronsRight class="w-4 h-4" />
        </a>
    </nav>
{/if}
