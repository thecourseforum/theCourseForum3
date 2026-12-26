<script lang="ts">
    import PageContainer from "$lib/components/layout/PageContainer.svelte";
    import CourseCard from "$lib/components/catalog/CourseCard.svelte";
    import EmptyState from "$lib/components/ui/EmptyState.svelte";
    import Breadcrumb from "$lib/components/ui/Breadcrumb.svelte";
    import RecencyToggle from "$lib/components/ui/RecencyToggle.svelte";

    let { data } = $props();

    let breadcrumbItems = $derived([
        { label: data.department.schoolName, href: "/browse" },
        { label: data.department.name },
    ]);

    const recencyOptions = [
        { label: "Latest Semester", value: "true" },
        { label: "Last 5 Years", value: "false" },
    ] as [{ label: string; value: string }, { label: string; value: string }];

    let recencySelected = $derived(data.latest ? "true" : "false");

    function buildRecencyHref(value: string): string {
        return `/department/${data.department.id}?latest=${value}`;
    }

    let emptyDescription = $derived(
        data.latest
            ? "No courses are being offered this semester. Try viewing the last 5 years."
            : "Consider selecting a different department.",
    );
</script>

<svelte:head>
    <title>{data.department.name} | theCourseForum</title>
    <meta
        name="description"
        content="Browse {data.department
            .name} courses at UVA. View ratings, difficulty, and GPA across all subjects in this department."
    />
</svelte:head>

<PageContainer class="flex w-full flex-col gap-6 py-8">
    <Breadcrumb items={breadcrumbItems} />

    <div class="flex items-center justify-between">
        <h1 class="text-3xl font-normal text-fg">
            {data.department.name}
        </h1>
        <RecencyToggle
            options={recencyOptions}
            selected={recencySelected}
            buildHref={buildRecencyHref}
        />
    </div>

    <p class="text-sm text-fg-muted">
        {data.total} course{data.total === 1 ? "" : "s"} found
    </p>

    {#if data.courses.length > 0}
        <div class="flex flex-col gap-3">
            {#each data.courses as course (course.id)}
                <CourseCard
                    mnemonic={course.mnemonic}
                    number={String(course.number)}
                    title={course.title}
                    semesterLastTaught={course.semesterLastTaught}
                    description={course.description}
                    averageRating={course.averageRating}
                    averageDifficulty={course.averageDifficulty}
                    averageGpa={course.averageGpa}
                    href={course.href}
                />
            {/each}
        </div>
    {:else}
        <EmptyState title="No courses found" description={emptyDescription} />
    {/if}
</PageContainer>
