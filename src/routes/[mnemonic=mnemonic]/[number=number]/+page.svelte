<script lang="ts">
    import PageContainer from "$lib/components/layout/PageContainer.svelte";
    import Card from "$lib/components/ui/Card.svelte";
    import Breadcrumb from "$lib/components/ui/Breadcrumb.svelte";
    import RecencyToggle from "$lib/components/ui/RecencyToggle.svelte";
    import InstructorCard from "$lib/components/catalog/InstructorCard.svelte";
    import { rememberRecentCourse } from "$lib/utils/recent-courses";

    let { data } = $props();

    const course = $derived(data.course);
    const instructors = $derived(data.instructors);
    const disciplines = $derived(data.disciplines);
    const prerequisites = $derived(data.prerequisites);

    $effect(() => rememberRecentCourse(course));

    // 3-level breadcrumb: School -> /browse, Dept -> /{mnemonic}, Course (current)
    const breadcrumbItems = $derived([
        {
            label: course.school.name,
            href: "/browse",
        },
        {
            label: course.department.name,
            href: `/${course.mnemonic}`,
        },
        { label: `${course.mnemonic} ${course.number}` },
    ]);

    // RecencyToggle options
    const recencyOptions: [
        { label: string; value: string },
        { label: string; value: string },
    ] = $derived([
        { label: data.latestSemesterLabel, value: "true" },
        { label: "Last 5 Years", value: "false" },
    ]);

    function buildRecencyHref(value: string): string {
        return `/${course.mnemonic}/${course.number}?latest=${value}`;
    }
</script>

<svelte:head>
    <title>{course.mnemonic} {course.number} | theCourseForum</title>
    <meta
        name="description"
        content="{course.mnemonic} {course.number} - {course.title}. Read reviews, see grade distributions, and find instructors."
    />
</svelte:head>

<PageContainer class="py-6">
    <!-- Breadcrumb -->
    <Breadcrumb items={breadcrumbItems} />

    <!-- Course Header -->
    <header class="mt-6">
        <h1 class="text-3xl font-normal text-primary sm:text-4xl">
            {course.mnemonic}
            {course.number}
        </h1>
        <p class="mt-1 text-lg text-fg-muted">
            {course.title}
        </p>
    </header>

    <!-- Course Description -->
    {#if course.description}
        <Card class="mt-8" padding="sm">
            <h2 class="text-lg font-semibold text-fg">Course Description</h2>

            {#if prerequisites || disciplines.length > 0}
                <div class="mt-3 flex flex-col gap-3">
                    {#if prerequisites}
                        <div>
                            <span class="text-sm font-medium text-fg"
                                >Prerequisites</span
                            >
                            <p class="text-sm text-fg-muted">
                                {prerequisites}
                            </p>
                        </div>
                    {/if}
                    {#if disciplines.length > 0}
                        <div>
                            <span class="text-sm font-medium text-fg"
                                >Disciplines</span
                            >
                            <p class="text-sm text-fg-muted">
                                {disciplines.join(", ")}
                            </p>
                        </div>
                    {/if}
                </div>
            {/if}

            <p class="mt-3 text-sm leading-relaxed text-fg-muted">
                {course.description}
            </p>
        </Card>
    {/if}

    <!-- Instructors -->
    <section class="mt-8" aria-label="Instructors">
        <div class="flex items-center justify-between">
            <h2 class="text-lg font-semibold text-fg">Instructors</h2>
            <RecencyToggle
                options={recencyOptions}
                selected={data.latestOnly ? "true" : "false"}
                buildHref={buildRecencyHref}
            />
        </div>

        {#if instructors.length > 0}
            <div class="mt-3 grid gap-3">
                {#each instructors as instructor (instructor.instructorId)}
                    <InstructorCard
                        instructorId={instructor.instructorId}
                        courseId={course.id}
                        fullName={instructor.fullName}
                        semesterLastTaught={instructor.semesterLastTaught}
                        times={instructor.sectionTimes
                            ? {
                                  "": instructor.sectionTimes
                                      .split(",")
                                      .map((t) => t.trim())
                                      .filter(Boolean),
                              }
                            : null}
                        rating={instructor.rating}
                        difficulty={instructor.difficulty}
                        gpa={instructor.gpa}
                        href={`/${course.mnemonic}/${course.number}/${instructor.instructorId}`}
                    />
                {/each}
            </div>
        {:else}
            <Card class="mt-6 text-center" padding="lg">
                <h3 class="text-base font-semibold text-fg">
                    No instructors this semester
                </h3>
                <p class="mt-1 text-sm text-fg-muted">
                    This course isn't being taught this semester. Try viewing
                    the last 5 years.
                </p>
            </Card>
        {/if}
    </section>
</PageContainer>
