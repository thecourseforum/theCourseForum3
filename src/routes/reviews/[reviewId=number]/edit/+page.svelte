<script lang="ts">
    import ReviewForm from "$lib/components/reviews/ReviewForm.svelte";
    import type { PageProps } from "./$types";
    let { data }: PageProps = $props();
    let r = $derived(data.review);
</script>

<svelte:head><title>Edit Review | theCourseForum</title></svelte:head>
<div class="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
    <h1 class="mb-8 text-2xl font-bold text-[var(--fg)] sm:text-3xl">
        Edit Review
    </h1>
    {#key data.id}
        <ReviewForm
            mode="course"
            edit={data}
            initialCourse={{
                id: String(r.courseId),
                mnemonic: r.mnemonic,
                number: r.number,
                title: r.title,
            }}
            initialInstructor={{ id: String(r.instructorId), name: r.name }}
            initialSemester={data.semesters.find(
                (s) => s.id === String(r.semesterId),
            )}
            submitUrl={`/api/reviews/${data.id}`}
            semestersUrl="/api/reviews/semesters"
            instructorsUrl="/api/reviews/instructors"
            duplicateCheckUrl="/api/reviews/check-duplicate"
            zeroHoursCheckUrl="/api/reviews/check-zero-hours"
        />
    {/key}
</div>
