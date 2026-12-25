<script lang="ts">
    import { untrack } from "svelte";
    import PageContainer from "$lib/components/layout/PageContainer.svelte";
    import Card from "$lib/components/ui/Card.svelte";
    import SearchResultsTabs from "$lib/components/catalog/SearchResultsTabs.svelte";
    import CourseCard from "$lib/components/catalog/CourseCard.svelte";
    import Pagination from "$lib/components/ui/Pagination.svelte";

    let { data } = $props();

    let activeTab = $state<string>(untrack(() => data.defaultTab ?? "courses"));

    let tabs = $derived([
        {
            id: "courses",
            label: "Courses",
            count: data.totalCourses,
        },
        {
            id: "instructors",
            label: "Instructors",
            count: data.results.instructors.length,
        },
        {
            id: "departments",
            label: "Departments",
            count: data.results.subdepartments.length,
        },
    ]);

    function handleTabChange(tabId: string) {
        activeTab = tabId;
    }

    // Group courses by mnemonic
    let groupedCourses = $derived.by(() => {
        const groups: Record<
            string,
            {
                mnemonic: string;
                courses: (typeof data.results.courses)[number][];
            }
        > = {};
        for (const course of data.results.courses) {
            if (!groups[course.mnemonic]) {
                groups[course.mnemonic] = {
                    mnemonic: course.mnemonic,
                    courses: [],
                };
            }
            groups[course.mnemonic].courses.push(course);
        }
        return Object.values(groups);
    });
</script>

<svelte:head>
    <title
        >{data.q
            ? `${data.q} | Search | theCourseForum`
            : "Search | theCourseForum"}</title
    >
    <meta
        name="description"
        content={data.q
            ? `Search results for "${data.q}" — courses, instructors, and departments.`
            : "Search courses, instructors, and departments at UVA."}
    />
</svelte:head>

<PageContainer class="py-8">
    <div class="mb-6">
        <h1 class="text-4xl font-normal text-[var(--fg)]">Search Results</h1>
        {#if data.q}
            <p class="mt-1 text-sm text-[var(--fg-muted)]">
                Showing matches for <span
                    class="font-medium text-[var(--primary)]">"{data.q}"</span
                >
            </p>
        {/if}
    </div>

    {#if data.q}
        <SearchResultsTabs {tabs} {activeTab} onTabChange={handleTabChange} />

        <div
            class="mt-6"
            role="tabpanel"
            id="tabpanel-{activeTab}"
            aria-labelledby="tab-{activeTab}"
        >
            {#if activeTab === "courses"}
                <div class="mb-4">
                    <h2 class="text-lg font-semibold text-[var(--fg)]">
                        Courses
                    </h2>
                    <p class="text-sm text-[var(--fg-muted)]">
                        {data.totalCourses} result{data.totalCourses === 1
                            ? ""
                            : "s"}
                    </p>
                </div>
                {#if data.results.courses.length > 0}
                    <div class="flex flex-col gap-6">
                        {#each groupedCourses as group (group.mnemonic)}
                            <section class="flex flex-col gap-3">
                                <h3
                                    class="border-b border-[var(--border)] pb-2 text-base font-semibold"
                                >
                                    <a
                                        href="/{group.mnemonic}"
                                        class="text-[var(--primary)] hover:underline"
                                    >
                                        {group.mnemonic}
                                    </a>
                                </h3>
                                <div class="flex flex-col gap-3">
                                    {#each group.courses as course (course.id)}
                                        <CourseCard
                                            mnemonic={course.mnemonic}
                                            number={String(course.number)}
                                            title={course.title}
                                            semesterLastTaught={course.semesterLastTaught}
                                            description={null}
                                            averageRating={course.averageRating}
                                            averageDifficulty={course.averageDifficulty}
                                            averageGpa={course.averageGpa}
                                            href={course.href}
                                        />
                                    {/each}
                                </div>
                            </section>
                        {/each}
                    </div>

                    {#if data.totalPages > 1}
                        <div class="mt-6 flex justify-center">
                            <Pagination
                                currentPage={data.page}
                                totalPages={data.totalPages}
                                baseHref="/search?q={encodeURIComponent(
                                    data.q,
                                )}&mode={data.mode}"
                                anchor=""
                                ariaLabel="Course search results pagination"
                            />
                        </div>
                    {/if}
                {:else}
                    <Card class="text-center" padding="lg">
                        <h3 class="text-base font-semibold text-[var(--fg)]">
                            No courses matched your search.
                        </h3>
                        <p class="mt-1 text-sm text-[var(--fg-muted)]">
                            Try adjusting your filters or search terms.
                        </p>
                    </Card>
                {/if}
            {:else if activeTab === "instructors"}
                <div class="mb-4">
                    <h2 class="text-lg font-semibold text-[var(--fg)]">
                        Instructors
                    </h2>
                    <p class="text-sm text-[var(--fg-muted)]">
                        {data.results.instructors.length} result{data.results
                            .instructors.length === 1
                            ? ""
                            : "s"}
                    </p>
                </div>
                {#if data.results.instructors.length > 0}
                    <div class="flex flex-col gap-1">
                        {#each data.results.instructors as instructor (instructor.id)}
                            <a
                                href={instructor.href}
                                class="rounded-md px-3 py-2 text-sm font-medium text-[var(--primary)] transition-colors hover:bg-[var(--bg-muted)] hover:underline"
                            >
                                {instructor.fullName}
                            </a>
                        {/each}
                    </div>
                {:else}
                    <Card class="text-center" padding="lg">
                        <h3 class="text-base font-semibold text-[var(--fg)]">
                            No professors matched your search.
                        </h3>
                        <p class="mt-1 text-sm text-[var(--fg-muted)]">
                            Try searching by last name.
                        </p>
                    </Card>
                {/if}
            {:else if activeTab === "departments"}
                <div class="mb-4">
                    <h2 class="text-lg font-semibold text-[var(--fg)]">
                        Departments
                    </h2>
                    <p class="text-sm text-[var(--fg-muted)]">
                        {data.results.subdepartments.length} result{data.results
                            .subdepartments.length === 1
                            ? ""
                            : "s"}
                    </p>
                </div>
                {#if data.results.subdepartments.length > 0}
                    <div class="flex flex-col gap-1">
                        {#each data.results.subdepartments as dept (dept.id)}
                            <a
                                href={dept.href}
                                class="flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors hover:bg-[var(--bg-muted)]"
                            >
                                <span
                                    class="font-semibold text-[var(--primary)]"
                                    >{dept.mnemonic}</span
                                >
                                <span class="text-[var(--fg-muted)]"
                                    >{dept.name}</span
                                >
                            </a>
                        {/each}
                    </div>
                {:else}
                    <Card class="text-center" padding="lg">
                        <h3 class="text-base font-semibold text-[var(--fg)]">
                            No departments matched your search.
                        </h3>
                        <p class="mt-1 text-sm text-[var(--fg-muted)]">
                            Try searching for a specific course code.
                        </p>
                    </Card>
                {/if}
            {/if}
        </div>
    {:else}
        <Card class="text-center" padding="lg">
            <p class="text-[var(--fg-muted)]">
                Enter a search term to find courses, instructors, and
                departments.
            </p>
        </Card>
    {/if}
</PageContainer>
