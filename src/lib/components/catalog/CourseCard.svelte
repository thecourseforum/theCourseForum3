<script lang="ts">
    import RatingStatTrio from "$lib/components/ratings/RatingStatTrio.svelte";

    let {
        mnemonic,
        number,
        title,
        semesterLastTaught,
        description,
        averageRating,
        averageDifficulty,
        averageGpa,
        href,
    }: {
        mnemonic: string;
        number: string;
        title: string;
        semesterLastTaught: string | null;
        description: string | null;
        averageRating: number | null;
        averageDifficulty: number | null;
        averageGpa: number | null;
        href: string;
    } = $props();

    let courseCode = $derived(`${mnemonic} ${number}`);
</script>

<!-- Layout mirrors tcf2 .course-card: main content + ratings, divider between
     (top border on mobile, left border on md). -->
<a
    {href}
    class="group flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 text-inherit no-underline transition-[border-color,box-shadow] duration-150 hover:border-[var(--fg-subtle)] hover:shadow-md focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:outline-none md:flex-row md:items-center md:gap-6"
    aria-label="{courseCode} — {title}"
>
    <div class="min-w-0 flex-1">
        <!-- Header: code (lg, blue) + title on one baseline row -->
        <div class="mb-1 flex flex-wrap items-baseline gap-2">
            <span class="text-lg font-semibold text-[var(--primary)]"
                >{courseCode}</span
            >
            <span class="text-base text-[var(--fg)]">{title}</span>
        </div>
        <!-- Meta: semester with calendar icon -->
        <div
            class="flex flex-wrap items-center gap-4 text-sm text-[var(--fg-muted)]"
        >
            <span class="flex items-center gap-1">
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    class="h-4 w-4"
                    aria-hidden="true"
                >
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"
                    ></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                {semesterLastTaught ?? "—"}
            </span>
        </div>
        {#if description}
            <p class="mt-2 line-clamp-2 text-sm text-[var(--fg-muted)]">
                {description}
            </p>
        {/if}
    </div>

    <div
        class="shrink-0 self-stretch border-t border-[var(--border)] pt-4 md:self-center md:border-t-0 md:border-l md:pt-0 md:pl-6"
    >
        <RatingStatTrio
            rating={averageRating}
            difficulty={averageDifficulty}
            gpa={averageGpa}
        />
    </div>
</a>
