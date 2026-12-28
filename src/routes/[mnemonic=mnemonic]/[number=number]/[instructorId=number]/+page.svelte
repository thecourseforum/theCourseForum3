<script lang="ts">
    import { page } from "$app/state";
    import PageContainer from "$lib/components/layout/PageContainer.svelte";
    import Card from "$lib/components/ui/Card.svelte";
    import Breadcrumb from "$lib/components/ui/Breadcrumb.svelte";
    import StatsCard from "$lib/components/ratings/StatsCard.svelte";
    import RatingsPanel from "$lib/components/ratings/RatingsPanel.svelte";
    import GradeDistributionChart from "$lib/components/ratings/GradeDistributionChart.svelte";
    import ReviewCard from "$lib/components/reviews/ReviewCard.svelte";
    import Pagination from "$lib/components/ui/Pagination.svelte";
    import SectionCard from "$lib/components/catalog/SectionCard.svelte";
    import { getContext } from "svelte";
    import { ME_CONTEXT, type MeContext } from "$lib/types/me";

    let { data } = $props();
    const { me } = getContext<MeContext>(ME_CONTEXT);

    // Zeroed buckets so the Grade Distribution panel always renders (the chart
    // shows its own "No grade data" empty state when every bucket is 0).
    const EMPTY_GRADES = {
        a_plus: 0,
        a: 0,
        a_minus: 0,
        b_plus: 0,
        b: 0,
        b_minus: 0,
        c_plus: 0,
        c: 0,
        c_minus: 0,
        dfw: 0,
    };

    // Breadcrumb: School -> /browse, Dept -> /{mnemonic}, Course -> /{m}/{n}, Instructor (current)
    const breadcrumbs = $derived([
        {
            label: data.course.school.name,
            href: "/browse",
        },
        {
            label: data.course.department.name,
            href: `/${data.course.mnemonic}`,
        },
        {
            label: `${data.course.mnemonic} ${data.course.number}`,
            href: `/${data.course.mnemonic}/${data.course.number}`,
        },
        { label: data.instructor.fullName },
    ]);

    const sortOptions = [
        { value: "recent", label: "Most Recent" },
        { value: "helpful", label: "Most Helpful" },
        { value: "highest", label: "Highest Rated" },
        { value: "lowest", label: "Lowest Rated" },
    ] as const;

    // Compute composite rating for StatsCardTrio
    const compositeRating = $derived(
        data.ratingAverages.instructor !== null &&
            data.ratingAverages.enjoyability !== null &&
            data.ratingAverages.recommendability !== null
            ? (data.ratingAverages.instructor +
                  data.ratingAverages.enjoyability +
                  data.ratingAverages.recommendability) /
                  3
            : null,
    );

    // Separate lecture vs other sections
    const lectureSections = $derived(data.sections.filter((s) => s.isLecture));
    const otherSections = $derived(data.sections.filter((s) => !s.isLecture));

    // Build SIS href for a section
    function buildSisHref(sectionNumber: string): string {
        return `https://sisuva.admin.virginia.edu/psc/ihprd/UVSS/SA/s/WEBLIB_HCX_CM.H_CLASS_DETAILS.FieldFormula.IScript_Main?institution=UVA01&term=${data.semCode}&class_nbr=${sectionNumber}`;
    }

    // Build base href for pagination (preserves sort param)
    const paginationBaseHref = $derived(
        `/${data.course.mnemonic}/${data.course.number}/${data.instructor.id}?sort=${data.sort}`,
    );
</script>

<svelte:head>
    <title
        >{data.course.mnemonic}
        {data.course.number} | {data.instructor.fullName} | theCourseForum</title
    >
    <meta
        name="description"
        content="Reviews for {data.instructor.fullName} teaching {data.course
            .mnemonic} {data.course.number} - {data.course.title}"
    />
    {#if !data.isCurrentSemester}
        <meta name="robots" content="noindex" />
    {/if}
</svelte:head>

<!-- Header with gradient background matching tcf2 -->
<div
    class="border-b border-[var(--border)] bg-gradient-to-br from-[var(--bg)] to-[var(--bg-muted)] py-8"
>
    <PageContainer>
        <!-- Breadcrumb -->
        <Breadcrumb items={breadcrumbs} />

        <!-- Title -->
        <header class="mt-6">
            <div
                class="flex flex-col gap-2 md:flex-row md:items-baseline md:gap-4"
            >
                <h1 class="text-4xl font-normal text-[var(--fg)]">
                    {data.course.mnemonic}
                    {data.course.number}
                </h1>
                <span class="text-xl text-[var(--fg-muted)]"
                    >{data.course.title}</span
                >
            </div>
        </header>

        <!-- Instructor Row -->
        <div
            class="mt-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
        >
            <div class="flex items-center gap-4">
                <a
                    href="/instructor/{data.instructor.id}"
                    class="flex items-center gap-2 text-lg font-medium text-[var(--primary)] no-underline hover:underline"
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        class="h-5 w-5"
                    >
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"
                        ></path>
                        <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                    {data.instructor.fullName}
                </a>
            </div>
            <div class="flex flex-wrap items-center gap-3">
                <span
                    class="inline-flex items-center rounded bg-[var(--primary)] px-3 py-2 text-sm font-medium text-white"
                >
                    Last taught: {data.semesterLastTaught}
                </span>
            </div>
        </div>
    </PageContainer>
</div>

<!-- Content area -->
<PageContainer class="py-8">
    <!-- Stats Grid: Left (trio + ratings bars in ONE card) | Right (grades) — 2-col on lg -->
    <section
        class="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2"
        aria-label="Rating statistics"
    >
        <!-- Left Column: Single card with stat trio at top + rating bars below -->
        <Card class="flex flex-col gap-5">
            <!-- Stat Trio Row -->
            <div
                class="grid grid-cols-3 gap-3"
                role="group"
                aria-label="Course statistics"
            >
                <StatsCard
                    value={compositeRating}
                    label="Rating"
                    format="decimal1"
                    colorScale="rating"
                />
                <StatsCard
                    value={data.ratingAverages.difficulty}
                    label="Difficulty"
                    format="decimal1"
                    colorScale="difficulty"
                />
                <StatsCard
                    value={data.grades?.averageGpa ?? null}
                    label="GPA"
                    format="decimal2"
                    colorScale="gpa"
                />
            </div>

            <!-- Rating Bars — always shown; rows render "—" when no data (tcf2). -->
            <hr class="border-t border-[var(--border)]" />
            <RatingsPanel
                instructor={data.ratingAverages.instructor}
                enjoyability={data.ratingAverages.enjoyability}
                difficulty={data.ratingAverages.difficulty}
                recommendability={data.ratingAverages.recommendability}
                amountReading={data.ratingAverages.amountReading}
                amountWriting={data.ratingAverages.amountWriting}
                amountGroup={data.ratingAverages.amountGroup}
                amountHomework={data.ratingAverages.amountHomework}
                totalHours={data.ratingAverages.totalHours}
                embedded
            />
        </Card>

        <!-- Right Column: Grade Distribution — always shown; the chart renders
             its own "No grade data" empty state when there are no grades (tcf2). -->
        <div>
            <GradeDistributionChart
                grades={data.grades?.grades ?? EMPTY_GRADES}
                averageGpa={data.grades?.averageGpa ?? null}
                totalEnrolled={data.grades?.totalEnrolled ?? null}
                initialView="pie"
            />
        </div>
    </section>

    <!-- Sections Panel (full-width row below stats, matching tcf2 sections-panel) -->
    {#if data.isCurrentSemester && data.sections.length > 0}
        <Card class="mt-8">
            <div class="mb-4 flex items-center justify-between">
                <h2 class="text-xl font-semibold text-[var(--fg)]">Sections</h2>
                <span
                    class="inline-flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-[var(--bg-muted)] px-2 text-xs font-semibold text-[var(--fg)]"
                >
                    {data.sections.length}
                </span>
            </div>
            <div class="max-h-[clamp(18rem,52vh,30rem)] overflow-y-auto pr-2">
                {#if lectureSections.length > 0}
                    <div>
                        <h3
                            class="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--fg-muted)]"
                        >
                            Lecture ({lectureSections.length})
                        </h3>
                        {#each lectureSections as section (section.number)}
                            <SectionCard
                                number={section.number}
                                type={section.type}
                                units={section.units
                                    ? parseFloat(section.units)
                                    : null}
                                times={section.times}
                                enrollmentTaken={section.enrollmentTaken}
                                enrollmentLimit={section.enrollmentLimit}
                                waitlistTaken={section.waitlistTaken}
                                waitlistLimit={section.waitlistLimit}
                                semCode={data.semCode}
                                href={buildSisHref(section.number)}
                            />
                        {/each}
                    </div>
                {/if}
                {#if otherSections.length > 0}
                    <div class={lectureSections.length > 0 ? "mt-4" : ""}>
                        <h3
                            class="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--fg-muted)]"
                        >
                            Other Sections ({otherSections.length})
                        </h3>
                        {#each otherSections as section (section.number)}
                            <SectionCard
                                number={section.number}
                                type={section.type}
                                units={section.units
                                    ? parseFloat(section.units)
                                    : null}
                                times={section.times}
                                enrollmentTaken={section.enrollmentTaken}
                                enrollmentLimit={section.enrollmentLimit}
                                waitlistTaken={section.waitlistTaken}
                                waitlistLimit={section.waitlistLimit}
                                semCode={data.semCode}
                                href={buildSisHref(section.number)}
                            />
                        {/each}
                    </div>
                {/if}
            </div>
        </Card>
    {/if}

    <!-- Review Summary (LLM) -->
    {#if data.reviewSummary}
        <section class="mt-8" aria-label="Review summary">
            <Card class="p-0">
                <div class="mb-3 flex items-center justify-between">
                    <span
                        class="text-sm font-semibold uppercase tracking-wide text-[var(--primary)]"
                        >Review Summary</span
                    >
                    <span class="text-sm text-[var(--fg-muted)]">
                        Updated {new Date(
                            data.reviewSummary.updatedAt,
                        ).toLocaleDateString("en-US", {
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                        })}
                    </span>
                </div>
                <p class="m-0 text-base leading-relaxed text-[var(--fg)]">
                    {data.reviewSummary.summaryText}
                </p>
            </Card>
        </section>
    {/if}

    <!-- Reviews Section -->
    <section class="mt-8" aria-label="Reviews" id="reviews">
        <div
            class="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
        >
            <h2 class="text-xl font-semibold text-[var(--fg)]">
                {data.reviewCount}
                {data.reviewCount === 1 ? "Review" : "Reviews"}
            </h2>
            <div class="flex flex-nowrap items-center gap-3">
                <a
                    href="/reviews/new?course={data.course.id}&instructor={data
                        .instructor.id}"
                    class="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-[var(--primary-hover)]"
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        class="h-4 w-4"
                    >
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    Add Review
                </a>

                <!-- Sort Control (hidden when no reviews) -->
                {#if data.reviews.length > 0}
                    <select
                        class="w-44 shrink-0 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1.5 text-sm text-[var(--fg)]"
                        aria-label="Sort reviews"
                        onchange={(e) => {
                            const target = e.currentTarget;
                            if (target.value) {
                                window.location.href = `?sort=${target.value}#reviews`;
                            }
                        }}
                    >
                        {#each sortOptions as option (option.value)}
                            <option
                                value={option.value}
                                selected={data.sort === option.value}
                            >
                                {option.label}
                            </option>
                        {/each}
                    </select>
                {/if}
            </div>
        </div>

        <!-- Review List -->
        {#if data.reviews.length > 0}
            <div class="flex flex-col gap-4">
                {#each data.reviews as review (review.id)}
                    <ReviewCard
                        returnUrl={page.url.pathname +
                            page.url.search +
                            "#reviews"}
                        {review}
                        userVote={me.votes[review.id] ?? 0}
                        isOwned={me.ownedReviewIds.has(review.id)}
                    />
                {/each}
            </div>

            <!-- Pagination -->
            {#if data.totalPages > 1}
                <div class="mt-6">
                    <Pagination
                        currentPage={data.page}
                        totalPages={data.totalPages}
                        baseHref={paginationBaseHref}
                        anchor="reviews"
                        ariaLabel="Reviews pagination"
                    />
                </div>
            {/if}
        {:else}
            <Card class="text-center" padding="lg">
                <svg
                    class="mx-auto h-10 w-10 text-[var(--fg-subtle)]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                >
                    <path
                        d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
                    ></path>
                </svg>
                <h3 class="mt-3 text-base font-semibold text-[var(--fg)]">
                    No reviews yet
                </h3>
                <p class="mt-1 text-sm text-[var(--fg-muted)]">
                    Be the first to share your experience with this course!
                </p>
                <a
                    href="/reviews/new?course={data.course.id}&instructor={data
                        .instructor.id}"
                    class="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--primary-hover)]"
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        class="h-4 w-4"
                    >
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    Add Review
                </a>
            </Card>
        {/if}
    </section>
</PageContainer>
