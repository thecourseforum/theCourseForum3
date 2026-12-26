<script lang="ts">
    import ReviewForm from "$lib/components/reviews/ReviewForm.svelte";

    let { data } = $props();
</script>

<svelte:head>
    <title>Write a Review | theCourseForum</title>
    <meta
        name="description"
        content="Share your experience — write a course review on theCourseForum."
    />
</svelte:head>

<div class="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
    <h1 class="text-2xl font-bold text-fg sm:text-3xl">Write a Review</h1>
    <p class="mt-2 text-fg-muted">
        Share your experience to help other students.
    </p>

    <div class="mt-8">
        <ReviewForm
            mode="course"
            initialCourse={data.initialCourse}
            initialInstructor={data.initialInstructor}
            semestersUrl="/api/reviews/semesters"
            instructorsUrl="/api/reviews/instructors"
            duplicateCheckUrl="/api/reviews/check-duplicate"
            zeroHoursCheckUrl="/api/reviews/check-zero-hours"
            submitUrl="/api/reviews"
        />
    </div>
</div>
