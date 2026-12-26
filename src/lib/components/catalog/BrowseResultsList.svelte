<script lang="ts">
    import CourseCard from "$lib/components/catalog/CourseCard.svelte";
    import Pagination from "$lib/components/ui/Pagination.svelte";

    export interface CourseCardProps {
        mnemonic: string;
        number: string;
        title: string;
        semesterLastTaught: string | null;
        description: string | null;
        averageRating: number | null;
        averageDifficulty: number | null;
        averageGpa: number | null;
        href: string;
    }

    export interface PaginationState {
        currentPage: number;
        totalPages: number;
        baseHref: string;
        anchor?: string;
    }

    let {
        grouped,
        total,
        pageObj = null,
        emptyTitle = "No results found",
        emptyDescription = "Try adjusting your search or filter criteria.",
        showGroupHeadings = true,
    }: {
        grouped: Record<
            string,
            { deptId: number; subdeptName: string; courses: CourseCardProps[] }
        >;
        total: number;
        pageObj?: PaginationState | null;
        emptyTitle?: string;
        emptyDescription?: string;
        /** Per-subdepartment group headings. Off for single-subject pages
         *  where the page <h1> already names the subject (matches tcf2). */
        showGroupHeadings?: boolean;
    } = $props();

    let departmentKeys = $derived(Object.keys(grouped));
    let isEmpty = $derived(departmentKeys.length === 0);

    let currentPage = $derived(pageObj?.currentPage ?? 1);
</script>

<section aria-label="Browse results" class="flex flex-col gap-8">
    {#if isEmpty}
        <div
            class="flex flex-col items-center justify-center gap-2 rounded-xl border border-border bg-bg-elevated px-6 py-16 text-center"
        >
            <h2 class="text-lg font-semibold text-fg">{emptyTitle}</h2>
            <p class="text-sm text-fg-muted">{emptyDescription}</p>
        </div>
    {:else}
        <p class="text-sm text-fg-muted">
            {total} course{total === 1 ? "" : "s"} found
        </p>

        {#each departmentKeys as key (key)}
            {@const dept = grouped[key]}
            <div class="flex flex-col gap-4">
                {#if showGroupHeadings}
                    <h2
                        class="border-b border-border pb-2 text-base font-semibold text-fg"
                    >
                        <a href="/{key}" class="text-primary hover:underline">
                            {dept.subdeptName}
                        </a>
                    </h2>
                {/if}
                <div class="flex flex-col gap-3">
                    {#each dept.courses as course (course.href)}
                        <CourseCard {...course} />
                    {/each}
                </div>
            </div>
        {/each}

        {#if pageObj && pageObj.totalPages > 1}
            <div class="flex justify-center pt-4">
                <Pagination
                    {currentPage}
                    totalPages={pageObj.totalPages}
                    baseHref={pageObj.baseHref}
                    anchor={pageObj.anchor ?? ""}
                    ariaLabel="Browse results pagination"
                    onPageChange={() => {}}
                />
            </div>
        {/if}
    {/if}
</section>
