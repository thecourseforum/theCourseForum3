<script lang="ts">
    import RatingStat from "$lib/components/ratings/RatingStat.svelte";

    let {
        instructorId: _instructorId,
        courseId: _courseId,
        fullName,
        semesterLastTaught,
        times = null,
        rating = null,
        difficulty = null,
        gpa = null,
        href,
    }: {
        instructorId: number;
        courseId: number;
        fullName: string;
        semesterLastTaught: string;
        times: Record<string, string[]> | null;
        rating: number | null;
        difficulty: number | null;
        gpa: number | null;
        href: string;
    } = $props();

    let timeEntries = $derived(times ? Object.entries(times) : []);
</script>

<a
    {href}
    class="group block rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 text-inherit no-underline transition-[border-color,box-shadow] duration-150 hover:border-[var(--fg-subtle)] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
    aria-label="Instructor {fullName}, last taught {semesterLastTaught}"
>
    <div
        class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"
    >
        <div class="min-w-0 flex-1">
            <h3 class="truncate text-base font-semibold text-[var(--fg)]">
                {fullName}
            </h3>
            <p class="mt-0.5 text-xs text-[var(--fg-muted)]">
                {semesterLastTaught}
            </p>

            {#if timeEntries.length > 0}
                <div
                    class="mt-2 flex flex-wrap gap-2"
                    aria-label="Section times"
                >
                    {#each timeEntries as [section, sectionTimes] (section)}
                        {#each sectionTimes as time, i (i)}
                            <span
                                class="rounded bg-[var(--bg-muted)] px-2 py-0.5 text-xs text-[var(--fg-muted)]"
                                >{time}</span
                            >
                        {/each}
                    {/each}
                </div>
            {/if}
        </div>

        <div
            class="flex shrink-0 items-center gap-1"
            aria-label="Ratings summary"
        >
            <RatingStat
                value={rating}
                label="Rating"
                colorScale="rating"
                size="sm"
            />
            <RatingStat
                value={difficulty}
                label="Difficulty"
                colorScale="difficulty"
                size="sm"
            />
            <RatingStat
                value={gpa}
                label="GPA"
                format="decimal2"
                colorScale="gpa"
                size="sm"
            />
        </div>
    </div>
</a>
