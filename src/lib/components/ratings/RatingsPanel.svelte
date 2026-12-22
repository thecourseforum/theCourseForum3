<script lang="ts">
    import Card from "$lib/components/ui/Card.svelte";
    import RatingBar from "$lib/components/ratings/RatingBar.svelte";
    import { getRatingQuality } from "$lib/utils/rating-colors";

    let {
        instructor,
        enjoyability,
        difficulty,
        recommendability,
        amountReading,
        amountWriting,
        amountGroup,
        amountHomework,
        totalHours,
        embedded = false,
    }: {
        instructor: number | null;
        enjoyability: number | null;
        difficulty: number | null;
        recommendability: number | null;
        amountReading: number | null;
        amountWriting: number | null;
        amountGroup: number | null;
        amountHomework: number | null;
        totalHours: number | null;
        embedded?: boolean;
    } = $props();

    function ratingVariant(
        value: number | null,
        scale: "rating" | "difficulty" | "gpa",
    ): "success" | "warning" | "danger" {
        const quality = getRatingQuality(value, scale);
        return quality ?? "warning";
    }
</script>

{#snippet content()}
    <!-- Core Ratings Section (tcf2: flat divider-separated list, no subheader) -->
    <section class="flex flex-col gap-4" aria-label="Core ratings">
        <RatingBar
            label="Instructor"
            value={instructor}
            max={5}
            colorVariant={ratingVariant(instructor, "rating")}
        />
        <RatingBar
            label="Enjoyability"
            value={enjoyability}
            max={5}
            colorVariant={ratingVariant(enjoyability, "rating")}
        />
        <RatingBar
            label="Difficulty"
            value={difficulty}
            max={5}
            colorVariant={ratingVariant(difficulty, "difficulty")}
        />
        <RatingBar
            label="Recommend"
            value={recommendability}
            max={5}
            colorVariant={ratingVariant(recommendability, "rating")}
        />
    </section>

    <!-- Divider -->
    <hr class="border-t border-[var(--border)]" />

    <!-- Workload Section -->
    <section class="flex flex-col gap-3" aria-label="Workload">
        <RatingBar
            label="Reading"
            value={amountReading}
            max={5}
            colorVariant={ratingVariant(amountReading, "difficulty")}
            compact
        />
        <RatingBar
            label="Writing"
            value={amountWriting}
            max={5}
            colorVariant={ratingVariant(amountWriting, "difficulty")}
            compact
        />
        <RatingBar
            label="Group Work"
            value={amountGroup}
            max={5}
            colorVariant={ratingVariant(amountGroup, "difficulty")}
            compact
        />
        <RatingBar
            label="Other"
            value={amountHomework}
            max={5}
            colorVariant={ratingVariant(amountHomework, "difficulty")}
            compact
        />
    </section>

    <!-- Divider -->
    <hr class="border-t border-[var(--border)]" />

    <!-- Total Hours Section -->
    <section class="flex flex-col gap-3" aria-label="Total hours per week">
        <h3
            class="text-xs font-semibold uppercase tracking-wide text-[var(--fg-muted)]"
        >
            Total Hours / Week
        </h3>
        <RatingBar
            label="Hours"
            value={totalHours}
            max={40}
            colorVariant={ratingVariant(totalHours, "difficulty")}
            showBar={false}
        />
    </section>
{/snippet}

{#if embedded}
    <div
        class="flex flex-col gap-5"
        role="region"
        aria-label="Ratings breakdown"
    >
        {@render content()}
    </div>
{:else}
    <Card
        class="flex flex-col gap-5"
        shadow={true}
        role="region"
        aria-label="Ratings breakdown"
    >
        {@render content()}
    </Card>
{/if}
