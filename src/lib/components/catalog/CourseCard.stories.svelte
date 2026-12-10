<script module lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import type { ComponentProps } from "svelte";
    import CourseCard from "./CourseCard.svelte";

    const { Story } = defineMeta({
        title: "catalog/CourseCard",
        component: CourseCard,
        tags: ["autodocs"],
    });

    type Props = ComponentProps<typeof CourseCard>;
</script>

{#snippet template(args: Props)}
    <div class="max-w-2xl p-4">
        <CourseCard {...args} />
    </div>
{/snippet}

<Story
    name="Default"
    {template}
    args={{
        mnemonic: "CS",
        number: "3240",
        title: "Advanced Software Development",
        semesterLastTaught: "Fall 2025",
        description:
            "Analyzes modern software engineering practice for multi-person projects; methods for requirements specification, design, implementation, verification, and maintenance of large software systems.",
        averageRating: 3.8,
        averageDifficulty: 3.2,
        averageGpa: 3.45,
        href: "/courses/cs-3240",
    }}
/>

<Story
    name="NoDescription"
    {template}
    args={{
        mnemonic: "ECON",
        number: "2010",
        title: "Principles of Microeconomics",
        semesterLastTaught: "Spring 2025",
        description: null,
        averageRating: 4.1,
        averageDifficulty: 2.8,
        averageGpa: 3.52,
        href: "/courses/econ-2010",
    }}
/>

<Story
    name="NoRatings"
    {template}
    args={{
        mnemonic: "PHYS",
        number: "3995",
        title: "Independent Research in Physics",
        semesterLastTaught: "Spring 2025",
        description:
            "Independent study and research under the supervision of a faculty member. May be repeated for credit.",
        averageRating: null,
        averageDifficulty: null,
        averageGpa: null,
        href: "/courses/phys-3995",
    }}
/>

<Story
    name="HighRatings"
    {template}
    args={{
        mnemonic: "CS",
        number: "2150",
        title: "Program and Data Representation",
        semesterLastTaught: "Fall 2025",
        description:
            "Introduces programs and data representation at the machine and assembly language level. Topics include how computers store and manipulate data and execute programs.",
        averageRating: 4.6,
        averageDifficulty: 2.1,
        averageGpa: 3.85,
        href: "/courses/cs-2150",
    }}
/>

<Story
    name="LowRatings"
    {template}
    args={{
        mnemonic: "CHEM",
        number: "1610",
        title: "Introductory Chemistry I",
        semesterLastTaught: "Fall 2025",
        description:
            "Introduction to the principles of chemistry with quantitative applications. Topics include stoichiometry, chemical equilibrium, and thermodynamics.",
        averageRating: 2.3,
        averageDifficulty: 4.1,
        averageGpa: 2.95,
        href: "/courses/chem-1610",
    }}
/>

<Story
    name="MobileStacked"
    {template}
    args={{
        mnemonic: "ENGR",
        number: "1020",
        title: "Introduction to Engineering with a Very Descriptive and Lengthy Course Title",
        semesterLastTaught: null,
        description:
            "An introduction to engineering disciplines, design methodology, and professional practice. Students work in teams to complete a design project.",
        averageRating: 3.5,
        averageDifficulty: 3.0,
        averageGpa: 3.6,
        href: "/courses/engr-1020",
    }}
/>
