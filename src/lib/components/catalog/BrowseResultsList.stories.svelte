<script module lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import type { ComponentProps } from "svelte";
    import BrowseResultsList from "./BrowseResultsList.svelte";

    const { Story } = defineMeta({
        title: "catalog/BrowseResultsList",
        component: BrowseResultsList,
        tags: ["autodocs"],
    });

    type Props = ComponentProps<typeof BrowseResultsList>;

    const sampleCourses = {
        cs: {
            deptId: 1,
            subdeptName: "Computer Science",
            courses: [
                {
                    mnemonic: "CS",
                    number: "3240",
                    title: "Advanced Software Development",
                    semesterLastTaught: "Fall 2025",
                    description:
                        "Analyzes modern software engineering practice for multi-person projects.",
                    averageRating: 3.8,
                    averageDifficulty: 3.2,
                    averageGpa: 3.45,
                    href: "/courses/cs-3240",
                },
                {
                    mnemonic: "CS",
                    number: "2150",
                    title: "Program and Data Representation",
                    semesterLastTaught: "Fall 2025",
                    description:
                        "Introduces programs and data representation at the machine and assembly language level.",
                    averageRating: 4.6,
                    averageDifficulty: 2.1,
                    averageGpa: 3.85,
                    href: "/courses/cs-2150",
                },
            ],
        },
        math: {
            deptId: 2,
            subdeptName: "Mathematics",
            courses: [
                {
                    mnemonic: "MATH",
                    number: "3351",
                    title: "Elementary Linear Algebra",
                    semesterLastTaught: "Spring 2025",
                    description:
                        "Systems of linear equations, matrix algebra, determinants, eigenvalues, and vector spaces.",
                    averageRating: 3.5,
                    averageDifficulty: 3.4,
                    averageGpa: 3.2,
                    href: "/courses/math-3351",
                },
            ],
        },
        econ: {
            deptId: 3,
            subdeptName: "Economics",
            courses: [
                {
                    mnemonic: "ECON",
                    number: "2010",
                    title: "Principles of Microeconomics",
                    semesterLastTaught: "Spring 2025",
                    description: null,
                    averageRating: 4.1,
                    averageDifficulty: 2.8,
                    averageGpa: 3.52,
                    href: "/courses/econ-2010",
                },
            ],
        },
    };
</script>

{#snippet template(args: Props)}
    <div class="max-w-3xl p-4">
        <BrowseResultsList {...args} />
    </div>
{/snippet}

<Story
    name="WithResults"
    {template}
    args={{
        grouped: sampleCourses,
        total: 4,
        pageObj: null,
    }}
/>

<Story
    name="SingleDepartment"
    {template}
    args={{
        grouped: { cs: sampleCourses.cs },
        total: 2,
        pageObj: null,
    }}
/>

<Story
    name="Empty"
    {template}
    args={{
        grouped: {},
        total: 0,
        pageObj: null,
        emptyTitle: "No courses match your search",
        emptyDescription:
            "Try broadening your filters or searching with different keywords.",
    }}
/>

<Story
    name="Paginated"
    {template}
    args={{
        grouped: sampleCourses,
        total: 87,
        pageObj: {
            currentPage: 3,
            totalPages: 9,
            baseHref: "/browse",
            anchor: "results",
        },
    }}
/>

<Story
    name="Loading"
    {template}
    args={{
        grouped: {},
        total: 0,
        pageObj: null,
        emptyTitle: "Loading courses...",
        emptyDescription: "Please wait while we fetch results.",
    }}
/>
