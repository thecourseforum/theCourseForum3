<script lang="ts">
    import MyReviewsPage from "$lib/components/account/MyReviewsPage.svelte";
    import type { UserReview } from "$lib/components/account/MyReviewsPage.svelte";
    import type { MePersonalization } from "$lib/types/me";

    let { data } = $props();

    // Build the MePersonalization for the page.
    // This is the user's own private page, so all reviews are owned.
    let me: MePersonalization = $derived({
        isAuthenticated: true,
        user: null,
        votes: {},
        ownedReviewIds: new Set(data.reviews.items.map((r) => String(r.id))),
    });

    // Map server data to the shape MyReviewsPage expects
    let reviews = $derived({
        items: data.reviews.items.map(
            (r): UserReview => ({
                id: String(r.id),
                authorName: "",
                semester: r.semesterLabel,
                createdAt: r.created,
                grade: r.grade,
                editedAt: r.editedAt,
                text: r.text || null,
                instructor: r.instructorRating,
                difficulty: r.difficulty,
                enjoyability: r.enjoyability,
                recommendability: r.recommendability,
                amountReading: r.amountReading,
                amountWriting: r.amountWriting,
                amountGroup: r.amountGroup,
                amountHomework: r.amountHomework,
                totalHours: r.hoursPerWeek,
                sumVotes: r.sumVotes,
                subjectHref: `/${r.course.mnemonic}/${r.course.number}/${r.instructor.id}`,
                subjectLabel: `${r.course.mnemonic} ${r.course.number} — ${r.instructor.fullName}`,
            }),
        ),
        currentPage: data.reviews.currentPage,
        totalPages: data.reviews.totalPages,
    });

    function handlePageChange(page: number) {
        const url = new URL(window.location.href);
        url.searchParams.set("page", String(page));
        window.location.href = url.toString();
    }

    function handleDelete(id: string) {
        // Submit a POST form to delete the review
        const form = document.createElement("form");
        form.method = "POST";
        form.action = `?/delete&reviewId=${id}`;
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = "reviewId";
        input.value = id;
        form.appendChild(input);
        document.body.appendChild(form);
        form.submit();
    }
</script>

<MyReviewsPage
    totalReviewsWritten={data.totalReviewsWritten}
    totalReviewUpvotes={data.totalReviewUpvotes}
    averageReviewRating={data.averageReviewRating}
    {reviews}
    mode="courses"
    {me}
    onPageChange={handlePageChange}
    onDelete={handleDelete}
/>
