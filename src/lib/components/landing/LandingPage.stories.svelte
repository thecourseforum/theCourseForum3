<script module lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import type { ComponentProps } from "svelte";
    import LandingPage from "./LandingPage.svelte";

    type Props = ComponentProps<typeof LandingPage>;

    const { Story } = defineMeta({
        title: "landing/LandingPage",
        component: LandingPage,
        tags: ["autodocs"],
    });

    const sampleReviews = [
        {
            href: "/CS/2150/42",
            text: "Excellent course that covers data structures in depth. The projects are challenging but rewarding.",
            source: "CS 2150 · Mark Floryan",
        },
        {
            href: "/ECON/2010/7",
            text: "Professor explains concepts clearly and the exams are fair. Would highly recommend.",
            source: "ECON 2010 · Kenneth Elzinga",
        },
        {
            href: "/PSYC/1010/15",
            text: "Fun intro class with engaging lectures. Light workload and interesting material.",
            source: "PSYC 1010 · Dennis Proffitt",
        },
        {
            href: "/MATH/3351/22",
            text: "Tough but essential for engineering majors. Office hours are a must.",
            source: "MATH 3351 · Thomas Humphries",
        },
        {
            href: "/ENGR/1624/31",
            text: "Great hands-on introduction to engineering. The team project is a highlight.",
            source: "ENGR 1624 · Chloe Edwards",
        },
    ];
</script>

<Story
    name="CoursesMode"
    args={{
        modeNoun: "course",
        spotlightReviews: sampleReviews,
    }}
>
    {#snippet template(args: Props)}
        <LandingPage {...args} />
    {/snippet}
</Story>

<Story
    name="ClubsMode"
    args={{
        modeNoun: "club",
        spotlightReviews: [
            {
                href: "/clubs/chess/reviews/1",
                text: "Welcoming community with weekly tournaments. Great for all skill levels.",
                source: "Chess Club",
            },
            {
                href: "/clubs/hiking/reviews/2",
                text: "Amazing weekend trips and a friendly group of outdoor enthusiasts.",
                source: "Hiking Club",
            },
        ],
    }}
>
    {#snippet template(args: Props)}
        <LandingPage {...args} />
    {/snippet}
</Story>

<Story
    name="NoSpotlightReviews"
    args={{
        modeNoun: "course",
        spotlightReviews: [],
    }}
>
    {#snippet template(args: Props)}
        <LandingPage {...args} />
    {/snippet}
</Story>

<Story
    name="WithSpotlightReviews"
    args={{
        modeNoun: "course",
        spotlightReviews: sampleReviews,
    }}
>
    {#snippet template(args: Props)}
        <LandingPage {...args} />
    {/snippet}
</Story>
