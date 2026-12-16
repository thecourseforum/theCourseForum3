<script context="module" lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import type { ComponentProps } from "svelte";
    import ReviewLogisticsGrid from "./ReviewLogisticsGrid.svelte";

    type Props = ComponentProps<typeof ReviewLogisticsGrid>;

    const { Story } = defineMeta({
        title: "reviews/ReviewLogisticsGrid",
        component: ReviewLogisticsGrid,
        tags: ["autodocs"],
    });

    const semesters = [
        { id: "fall-2025", label: "Fall 2025" },
        { id: "spring-2025", label: "Spring 2025" },
        { id: "fall-2024", label: "Fall 2024" },
        { id: "spring-2024", label: "Spring 2024" },
    ];

    const instructors = [
        { id: "1", name: "Smith, Jane" },
        { id: "2", name: "Doe, John" },
        { id: "3", name: "Johnson, Alice" },
    ];
</script>

<Story name="Disabled">
    {#snippet template(args: Props)}
        <div class="max-w-lg">
            <ReviewLogisticsGrid
                {...args}
                mode="course"
                {semesters}
                disabled={true}
            />
        </div>
    {/snippet}
</Story>

<Story name="LoadingSemesters">
    {#snippet template(args: Props)}
        <div class="max-w-lg">
            <p class="mb-2 text-xs text-[var(--fg-muted)]">
                Course selected; semesters are loading.
            </p>
            <ReviewLogisticsGrid
                {...args}
                mode="course"
                {semesters}
                loading={true}
            />
        </div>
    {/snippet}
</Story>

<Story name="SemesterReady">
    {#snippet template(args: Props)}
        <div class="max-w-lg">
            <ReviewLogisticsGrid
                {...args}
                mode="course"
                {semesters}
                selectedSemester="fall-2025"
            />
        </div>
    {/snippet}
</Story>

<Story name="InstructorLoading">
    {#snippet template(args: Props)}
        <div class="max-w-lg">
            <p class="mb-2 text-xs text-[var(--fg-muted)]">
                Semester selected; instructors are loading (no instructors prop
                yet).
            </p>
            <ReviewLogisticsGrid
                {...args}
                mode="course"
                {semesters}
                selectedSemester="fall-2025"
                instructors={undefined}
            />
        </div>
    {/snippet}
</Story>

<Story name="InstructorReady">
    {#snippet template(args: Props)}
        <div class="max-w-lg">
            <ReviewLogisticsGrid
                {...args}
                mode="course"
                {semesters}
                {instructors}
                selectedSemester="fall-2025"
                selectedInstructor="2"
            />
        </div>
    {/snippet}
</Story>

<Story name="InstructorError">
    {#snippet template(args: Props)}
        <div class="max-w-lg">
            <ReviewLogisticsGrid
                {...args}
                mode="course"
                {semesters}
                {instructors}
                selectedSemester="fall-2025"
                error="Could not load instructors. Please try again."
            />
        </div>
    {/snippet}
</Story>

<Story name="ClubModeComplete">
    {#snippet template(args: Props)}
        <div class="max-w-lg">
            <p class="mb-2 text-xs text-[var(--fg-muted)]">
                Club mode hides the instructor field entirely.
            </p>
            <ReviewLogisticsGrid
                {...args}
                mode="club"
                {semesters}
                selectedSemester="spring-2025"
            />
        </div>
    {/snippet}
</Story>
