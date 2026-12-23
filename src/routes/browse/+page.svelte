<script lang="ts">
    import PageContainer from "$lib/components/layout/PageContainer.svelte";
    import AdvancedSearchForm from "$lib/components/catalog/AdvancedSearchForm.svelte";
    import SchoolSection from "$lib/components/catalog/SchoolSection.svelte";
    import BrowseResultsList from "$lib/components/catalog/BrowseResultsList.svelte";
    import Breadcrumb from "$lib/components/ui/Breadcrumb.svelte";
    import type {
        CourseCardProps,
        PaginationState,
    } from "$lib/components/catalog/BrowseResultsList.svelte";

    let { data } = $props();

    // Build grouped results for BrowseResultsList when searching
    let grouped = $derived.by(() => {
        if (!data.searchResults) return {};
        const result: Record<
            string,
            { deptId: number; subdeptName: string; courses: CourseCardProps[] }
        > = {};
        for (const course of data.searchResults.items) {
            const key = course.mnemonic;
            if (!result[key]) {
                result[key] = {
                    deptId: 0,
                    subdeptName: `${course.mnemonic}`,
                    courses: [],
                };
            }
            result[key].courses.push({
                mnemonic: course.mnemonic,
                number: String(course.number),
                title: course.title,
                semesterLastTaught: course.semesterLastTaught,
                description: course.description,
                averageRating: course.averageRating,
                averageDifficulty: course.averageDifficulty,
                averageGpa: course.averageGpa,
                href: course.href,
            });
        }
        return result;
    });

    let pageObj: PaginationState | null = $derived.by(() => {
        if (!data.searchResults || data.searchResults.totalPages <= 1)
            return null;
        return {
            currentPage: data.searchResults.page,
            totalPages: data.searchResults.totalPages,
            baseHref: data.paginationBaseHref,
            anchor: "results",
        };
    });

    // Determine if any advanced filter params are active (for AdvancedSearchForm)
    let hasAdvancedParams = $derived(
        !!(
            data.values.sort ||
            data.values.discipline ||
            data.values.days ||
            data.values.component ||
            data.values.instructor ||
            data.values.description ||
            data.values.units_min ||
            data.values.units_max ||
            data.values.open_sections ||
            data.values.start_time ||
            data.values.end_time
        ),
    );

    // Map schools to SchoolSection props: list departments by name (no code badge)
    let schoolSections = $derived(
        data.schools.map((school) => {
            const departments = school.departments.map((dept) => ({
                name: dept.name,
                href: `/department/${dept.id}`,
            }));
            return {
                id: school.id,
                name: school.name,
                departmentCount: departments.length,
                departments,
            };
        }),
    );
</script>

<svelte:head>
    <title>Browse | theCourseForum</title>
    <meta
        name="description"
        content="Browse all schools, departments, and subjects at UVA. Use advanced search to filter courses by semester, school, subject, discipline, and days."
    />
</svelte:head>

<PageContainer class="py-8">
    <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Browse" }]} />

    <div class="mt-6">
        <h1 class="text-4xl font-normal text-[var(--fg)]">
            {#if data.isSearching}
                Search Results
            {:else}
                Browse
            {/if}
        </h1>
        <p class="mt-2 text-sm text-[var(--fg-muted)]">
            {#if data.isSearching}
                {data.searchResults?.total ?? 0} course{(data.searchResults
                    ?.total ?? 0) === 1
                    ? ""
                    : "s"} found.
            {:else}
                Find courses and instructors across all UVA departments.
            {/if}
        </p>
    </div>

    <!-- Advanced Search Form -->
    <div class="mt-8">
        {#key data.values}
            <AdvancedSearchForm
                action="/browse"
                semesterChoices={data.formChoices.semesterChoices}
                schoolChoices={data.formChoices.schoolChoices}
                subjectChoices={data.formChoices.subjectChoices}
                sortChoices={data.formChoices.sortChoices}
                disciplineChoices={data.formChoices.disciplineChoices}
                daysChoices={data.formChoices.daysChoices}
                values={data.values}
                {hasAdvancedParams}
            />
        {/key}
    </div>

    <!-- Results or School Grid -->
    <div class="mt-10" id="results">
        {#if data.isSearching}
            <BrowseResultsList
                {grouped}
                total={data.searchResults?.total ?? 0}
                {pageObj}
                emptyTitle="No courses found"
                emptyDescription="Try adjusting your filter criteria or clearing some filters."
            />
        {:else}
            <div class="flex flex-col gap-4">
                {#each schoolSections as school (school.id)}
                    <SchoolSection
                        id={school.id}
                        name={school.name}
                        departmentCount={school.departmentCount}
                        departments={school.departments}
                    />
                {/each}
            </div>
        {/if}
    </div>
</PageContainer>
