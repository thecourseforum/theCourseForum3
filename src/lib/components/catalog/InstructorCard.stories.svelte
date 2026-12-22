<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import type { ComponentProps } from "svelte";
    import InstructorCard from "./InstructorCard.svelte";

    const { Story } = defineMeta({
        title: "catalog/InstructorCard",
        component: InstructorCard,
        tags: ["autodocs"],
    });

    type Props = ComponentProps<typeof InstructorCard>;
</script>

{#snippet template(args: Props)}
    <div class="max-w-lg p-4">
        <InstructorCard {...args} />
    </div>
{/snippet}

<Story
    name="Default"
    {template}
    args={{
        instructorId: 101,
        courseId: 42,
        fullName: "Aaron Bloomfield",
        semesterLastTaught: "Fall 2024",
        times: { "001": ["MWF 10:00-10:50"] },
        rating: 4.2,
        difficulty: 3.1,
        gpa: 3.45,
        href: "/instructor/101/course/42",
    }}
/>

<Story
    name="NoTimes"
    {template}
    args={{
        instructorId: 102,
        courseId: 42,
        fullName: "Mark Floryan",
        semesterLastTaught: "Spring 2024",
        times: null,
        rating: 4.6,
        difficulty: 2.8,
        gpa: 3.72,
        href: "/instructor/102/course/42",
    }}
/>

<Story
    name="NoRatings"
    {template}
    args={{
        instructorId: 103,
        courseId: 42,
        fullName: "Luther Tychonievich",
        semesterLastTaught: "Fall 2023",
        times: { "001": ["TR 9:30-10:45"] },
        rating: null,
        difficulty: null,
        gpa: null,
        href: "/instructor/103/course/42",
    }}
/>

<Story
    name="MultipleSections"
    {template}
    args={{
        instructorId: 104,
        courseId: 42,
        fullName: "Robbie Hott",
        semesterLastTaught: "Fall 2024",
        times: {
            "001": ["MWF 9:00-9:50"],
            "002": ["MWF 11:00-11:50"],
            "003": ["TR 14:00-15:15"],
        },
        rating: 3.8,
        difficulty: 3.5,
        gpa: 3.38,
        href: "/instructor/104/course/42",
    }}
/>

<Story name="MobileStacked">
    <div class="max-w-[320px] p-4">
        <InstructorCard
            instructorId={105}
            courseId={42}
            fullName="Charles Reiss"
            semesterLastTaught="Spring 2025"
            times={{
                "001": ["MWF 13:00-13:50"],
                "002": ["TR 11:00-12:15"],
            }}
            rating={3.4}
            difficulty={4.1}
            gpa={3.15}
            href="/instructor/105/course/42"
        />
    </div>
</Story>
