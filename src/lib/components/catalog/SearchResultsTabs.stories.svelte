<script module lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import type { ComponentProps } from "svelte";
    import SearchResultsTabs from "./SearchResultsTabs.svelte";

    const { Story } = defineMeta({
        title: "catalog/SearchResultsTabs",
        component: SearchResultsTabs,
        tags: ["autodocs"],
    });

    type Props = ComponentProps<typeof SearchResultsTabs>;
</script>

{#snippet template(args: Props)}
    <SearchResultsTabs {...args} />
{/snippet}

<Story
    name="CoursesActive"
    {template}
    args={{
        tabs: [
            { id: "courses", label: "Courses", count: 142 },
            { id: "instructors", label: "Instructors", count: 38 },
            { id: "departments", label: "Departments", count: 5 },
        ],
        activeTab: "courses",
    }}
/>

<Story
    name="InstructorsActive"
    {template}
    args={{
        tabs: [
            { id: "courses", label: "Courses", count: 142 },
            { id: "instructors", label: "Instructors", count: 38 },
            { id: "departments", label: "Departments", count: 5 },
        ],
        activeTab: "instructors",
    }}
/>

<Story
    name="DepartmentsActive"
    {template}
    args={{
        tabs: [
            { id: "courses", label: "Courses", count: 142 },
            { id: "instructors", label: "Instructors", count: 38 },
            { id: "departments", label: "Departments", count: 5 },
        ],
        activeTab: "departments",
    }}
/>

<Story
    name="ClubsMode"
    {template}
    args={{
        tabs: [
            { id: "clubs", label: "Clubs", count: 67 },
            { id: "categories", label: "Categories", count: 12 },
        ],
        activeTab: "clubs",
    }}
/>

<Story
    name="ZeroResults"
    {template}
    args={{
        tabs: [
            { id: "courses", label: "Courses", count: 0 },
            { id: "instructors", label: "Instructors", count: 0 },
            { id: "departments", label: "Departments", count: 0 },
        ],
        activeTab: "courses",
    }}
/>

<Story
    name="ManyTabs"
    {template}
    args={{
        tabs: [
            { id: "courses", label: "Courses", count: 1024 },
            { id: "instructors", label: "Instructors", count: 256 },
            { id: "departments", label: "Departments", count: 18 },
            { id: "clubs", label: "Clubs", count: 93 },
            { id: "reviews", label: "Reviews", count: 4871 },
            { id: "questions", label: "Questions", count: 312 },
        ],
        activeTab: "courses",
    }}
/>
