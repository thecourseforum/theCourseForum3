<script lang="ts">
    import RatingStat from "$lib/components/ratings/RatingStat.svelte";

    let {
        rating,
        difficulty,
        gpa,
    }: {
        rating: number | null;
        difficulty: number | null;
        gpa: number | null;
    } = $props();
</script>

<div
    class="flex items-center divide-x divide-border"
    role="group"
    aria-label="Rating statistics"
>
    <RatingStat
        value={rating}
        label="Rating"
        format="decimal1"
        colorScale="rating"
        size="sm"
    />
    <RatingStat
        value={difficulty}
        label="Difficulty"
        format="decimal1"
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
