<script module lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import type { ComponentProps } from "svelte";
    import SchoolSection from "./SchoolSection.svelte";

    const { Story } = defineMeta({
        title: "catalog/SchoolSection",
        component: SchoolSection,
        tags: ["autodocs"],
    });

    type Props = ComponentProps<typeof SchoolSection>;

    const sampleDepartments = [
        { name: "Computer Science", href: "/departments/cs" },
        { name: "Electrical Engineering", href: "/departments/ee" },
        { name: "Systems Engineering", href: "/departments/se" },
        { name: "Mechanical Engineering", href: "/departments/me" },
    ];

    const manyDepartments = [
        { name: "Computer Science", href: "/departments/cs" },
        { name: "Electrical Engineering", href: "/departments/ee" },
        { name: "Systems Engineering", href: "/departments/se" },
        { name: "Mechanical Engineering", href: "/departments/me" },
        { name: "Biomedical Engineering", href: "/departments/bme" },
        { name: "Chemical Engineering", href: "/departments/che" },
        { name: "Civil Engineering", href: "/departments/ce" },
        { name: "Materials Science", href: "/departments/mse" },
        { name: "Aerospace Engineering", href: "/departments/ae" },
    ];
</script>

{#snippet template(args: Props)}
    <div class="max-w-3xl p-4">
        <SchoolSection {...args} />
    </div>
{/snippet}

<Story
    name="Collapsed"
    {template}
    args={{
        id: 1,
        name: "School of Engineering and Applied Science",
        departmentCount: 4,
        departments: sampleDepartments,
        defaultOpen: false,
    }}
/>

<Story
    name="Expanded"
    {template}
    args={{
        id: 2,
        name: "School of Engineering and Applied Science",
        departmentCount: 4,
        departments: sampleDepartments,
        defaultOpen: true,
    }}
/>

<Story
    name="SingleDepartment"
    {template}
    args={{
        id: 3,
        name: "School of Architecture",
        departmentCount: 1,
        departments: [{ name: "Architecture", href: "/departments/arch" }],
        defaultOpen: true,
    }}
/>

<Story
    name="ManyDepartments"
    {template}
    args={{
        id: 4,
        name: "College of Arts and Sciences",
        departmentCount: 9,
        departments: manyDepartments,
        defaultOpen: true,
    }}
/>

<Story
    name="HoverHeader"
    {template}
    args={{
        id: 5,
        name: "School of Engineering and Applied Science",
        departmentCount: 4,
        departments: sampleDepartments,
        defaultOpen: false,
    }}
/>
