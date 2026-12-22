<script lang="ts">
    import PageContainer from "$lib/components/layout/PageContainer.svelte";
    import Card from "$lib/components/ui/Card.svelte";
    import Breadcrumb from "$lib/components/ui/Breadcrumb.svelte";
    import StatsCardTrio from "$lib/components/ratings/StatsCardTrio.svelte";
    import RecencyToggle from "$lib/components/ui/RecencyToggle.svelte";
    import Pagination from "$lib/components/ui/Pagination.svelte";
    import type {
        InstructorDetail,
        InstructorCourseBreakdown,
    } from "$lib/server/db/queries";

    interface SubdeptGroup {
        subdepartmentName: string;
        courses: InstructorCourseBreakdown[];
    }

    let {
        data,
    }: {
        data: {
            instructor: InstructorDetail;
            latest: boolean;
        };
    } = $props();

    const instructor = $derived(data.instructor);

    const breadcrumbItems = $derived([
        { label: "Browse", href: "/browse" },
        { label: instructor.fullName },
    ]);

    // Group courses by subdepartment
    const coursesBySubdept = $derived(
        instructor.courses.items.reduce<Record<string, SubdeptGroup>>(
            (acc, course) => {
                const key = course.subdepartmentName;
                if (!acc[key]) {
                    acc[key] = { subdepartmentName: key, courses: [] };
                }
                acc[key].courses.push(course);
                return acc;
            },
            {},
        ),
    );

    const subdeptEntries = $derived(
        Object.values(coursesBySubdept).sort((a, b) =>
            a.subdepartmentName.localeCompare(b.subdepartmentName),
        ),
    );

    const recencyOptions = $derived([
        { label: "Latest Semester", value: "true" },
        { label: "Last 5 Years", value: "false" },
    ] as [{ label: string; value: string }, { label: string; value: string }]);

    const recencySelected = $derived(data.latest ? "true" : "false");

    function buildRecencyHref(value: string): string {
        return `?latest=${value}`;
    }

    const paginationBaseHref = $derived(
        `/instructor/${instructor.id}?latest=${data.latest ? "true" : "false"}`,
    );
</script>

<svelte:head>
    <title>{instructor.fullName} | theCourseForum</title>
    <meta
        name="description"
        content="Instructor profile for {instructor.fullName} with ratings, difficulty, and GPA across all courses taught."
    />
    {#if !instructor.isTeachingCurrentSemester}
        <meta name="robots" content="noindex" />
    {/if}
</svelte:head>

<PageContainer class="py-8">
    <Breadcrumb items={breadcrumbItems} />

    <!-- Header -->
    <header class="mt-6">
        <div
            class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
        >
            <div>
                <h1 class="text-4xl font-normal text-[var(--fg)]">
                    {instructor.fullName}
                </h1>
                {#if instructor.email}
                    <p class="mt-1 text-[var(--fg-muted)]">
                        <a
                            href="mailto:{instructor.email}"
                            class="text-[var(--primary)] hover:underline"
                        >
                            {instructor.email}
                        </a>
                    </p>
                {/if}
                {#if !instructor.isTeachingCurrentSemester}
                    <div
                        class="mt-3 inline-flex items-center gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200"
                    >
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                            class="h-4 w-4"
                            aria-hidden="true"
                        >
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="12" y1="8" x2="12" y2="12"></line>
                            <line x1="12" y1="16" x2="12.01" y2="16"></line>
                        </svg>
                        <span>Not currently teaching UVA courses</span>
                    </div>
                {/if}
            </div>

            <!-- Stats Summary -->
            <div class="shrink-0">
                <StatsCardTrio
                    rating={instructor.averageRating}
                    difficulty={instructor.averageDifficulty}
                    gpa={instructor.averageGpa}
                />
            </div>
        </div>
    </header>

    <!-- Recency Toggle -->
    <div class="mt-6 flex items-center justify-end">
        <RecencyToggle
            options={recencyOptions}
            selected={recencySelected}
            buildHref={buildRecencyHref}
        />
    </div>

    <!-- Per-Subdepartment Course Breakdown -->
    <section class="mt-6" aria-label="Courses by subject">
        {#if subdeptEntries.length > 0}
            {#each subdeptEntries as group (group.subdepartmentName)}
                <div class="mt-6">
                    <h2
                        class="border-b-2 border-[var(--primary)] pb-2 text-xl font-semibold text-[var(--fg)]"
                    >
                        {group.subdepartmentName}
                    </h2>
                    <ul class="mt-4 space-y-3">
                        {#each group.courses as course (course.courseId)}
                            <li>
                                <a
                                    href={course.href}
                                    class="block rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 shadow-sm transition-[border-color,box-shadow] duration-150 hover:border-[var(--fg-subtle)] hover:shadow-md focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
                                >
                                    <div
                                        class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div>
                                            <span
                                                class="font-semibold text-[var(--fg)]"
                                            >
                                                {course.mnemonic}
                                                {course.number}
                                            </span>
                                            <span
                                                class="ml-2 text-[var(--fg-muted)]"
                                            >
                                                {course.title}
                                            </span>
                                        </div>
                                        <span
                                            class="text-sm text-[var(--fg-subtle)]"
                                        >
                                            {course.semesterLastTaught}
                                        </span>
                                    </div>
                                    <div class="mt-2 flex gap-4 text-sm">
                                        <span class="text-[var(--fg-subtle)]">
                                            Rating: {course.rating !== null
                                                ? course.rating.toFixed(1)
                                                : "N/A"}
                                        </span>
                                        <span class="text-[var(--fg-subtle)]">
                                            Difficulty: {course.difficulty !==
                                            null
                                                ? course.difficulty.toFixed(1)
                                                : "N/A"}
                                        </span>
                                        <span class="text-[var(--fg-subtle)]">
                                            GPA: {course.gpa !== null
                                                ? course.gpa.toFixed(2)
                                                : "N/A"}
                                        </span>
                                        <span class="text-[var(--fg-subtle)]">
                                            {course.reviewCount}
                                            {course.reviewCount === 1
                                                ? "review"
                                                : "reviews"}
                                        </span>
                                    </div>
                                </a>
                            </li>
                        {/each}
                    </ul>
                </div>
            {/each}

            <!-- Pagination -->
            {#if instructor.courses.totalPages > 1}
                <div class="mt-8 flex justify-center">
                    <Pagination
                        currentPage={instructor.courses.page}
                        totalPages={instructor.courses.totalPages}
                        baseHref={paginationBaseHref}
                        ariaLabel="Instructor courses pagination"
                    />
                </div>
            {/if}
        {:else}
            <Card class="mt-6 text-center" padding="lg">
                <h2 class="text-lg font-medium text-[var(--fg)]">
                    No courses found
                </h2>
                <p class="mt-1 text-sm text-[var(--fg-muted)]">
                    This instructor hasn't taught any courses recently.
                </p>
            </Card>
        {/if}
    </section>
</PageContainer>
