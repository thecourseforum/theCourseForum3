<script context="module" lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import type { ComponentProps } from "svelte";
    import ReviewForm from "./ReviewForm.svelte";

    type Props = ComponentProps<typeof ReviewForm>;

    const { Story } = defineMeta({
        title: "reviews/ReviewForm",
        component: ReviewForm,
        tags: ["autodocs"],
    });

    const mockCourse = {
        id: "cs-2150",
        mnemonic: "CS",
        number: "2150",
        title: "Program and Data Representation",
    };

    const mockClub = {
        id: "club-42",
        name: "Hoos Coding",
    };

    const baseUrls = {
        semestersUrl: "/api/semesters",
        instructorsUrl: "/api/instructors",
        duplicateCheckUrl: "/api/duplicate-check",
        zeroHoursCheckUrl: "/api/zero-hours-check",
        submitUrl: "/api/reviews",
    };
</script>

<Story name="InitialLocked">
    {#snippet template(args: Props)}
        <div class="max-w-2xl">
            <ReviewForm {...args} mode="course" {...baseUrls} />
        </div>
    {/snippet}
</Story>

<Story name="CoursePreselected">
    {#snippet template(args: Props)}
        <div class="max-w-2xl">
            <ReviewForm
                {...args}
                mode="course"
                initialCourse={mockCourse}
                initialSemester={{ id: "fall-2025", label: "Fall 2025" }}
                {...baseUrls}
            />
        </div>
    {/snippet}
</Story>

<Story name="FullyUnlocked">
    {#snippet template(args: Props)}
        <div class="max-w-2xl">
            <ReviewForm
                {...args}
                mode="course"
                initialCourse={mockCourse}
                initialSemester={{ id: "fall-2025", label: "Fall 2025" }}
                initialInstructor={{ id: "2", name: "Doe, John" }}
                {...baseUrls}
            />
        </div>
    {/snippet}
</Story>

<Story name="ClubMode">
    {#snippet template(args: Props)}
        <div class="max-w-2xl">
            <ReviewForm
                {...args}
                mode="club"
                initialClub={mockClub}
                initialSemester={{ id: "spring-2025", label: "Spring 2025" }}
                {...baseUrls}
            />
        </div>
    {/snippet}
</Story>

<Story name="Submitting">
    {#snippet template(args: Props)}
        <div class="max-w-2xl">
            <ReviewForm
                {...args}
                mode="course"
                initialCourse={mockCourse}
                initialSemester={{ id: "fall-2025", label: "Fall 2025" }}
                initialInstructor={{ id: "1", name: "Smith, Jane" }}
                {...baseUrls}
                onSubmit={() => {
                    // Simulates submit in progress - button will show loading
                }}
            />
        </div>
    {/snippet}
</Story>

<Story name="ValidationError">
    {#snippet template(args: Props)}
        <div class="max-w-2xl">
            <ReviewForm
                {...args}
                mode="course"
                initialCourse={mockCourse}
                {...baseUrls}
            />
            <p class="mt-4 text-xs text-[var(--fg-muted)]">
                Click "Submit Review" without completing logistics/ratings to
                see validation errors.
            </p>
        </div>
    {/snippet}
</Story>
