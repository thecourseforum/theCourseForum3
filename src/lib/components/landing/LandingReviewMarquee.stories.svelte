<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import type { ComponentProps } from "svelte";
    import LandingReviewMarquee from "./LandingReviewMarquee.svelte";

    const { Story } = defineMeta({
        title: "landing/LandingReviewMarquee",
        component: LandingReviewMarquee,
        tags: ["autodocs"],
    });

    type Props = ComponentProps<typeof LandingReviewMarquee>;

    const sampleItems = [
        {
            href: "/courses/CS-1110",
            text: "Incredibly well-taught intro course. The professor makes complex topics accessible and engaging.",
            source: "CS 1110 - Introduction to Computing",
        },
        {
            href: "/courses/ECON-2010",
            text: "Fair grading, engaging lectures. Would recommend to anyone interested in microeconomics.",
            source: "ECON 2010 - Intermediate Microeconomics",
        },
        {
            href: "/courses/ENGL-3810",
            text: "One of the best writing workshops I have taken. Small class size allows for meaningful feedback.",
            source: "ENGL 3810 - Advanced Fiction Writing",
        },
        {
            href: "/courses/MATH-3354",
            text: "Challenging but rewarding. The problem sets really help solidify abstract algebra concepts.",
            source: "MATH 3354 - Survey of Algebra",
        },
        {
            href: "/courses/PSYC-2200",
            text: "Fascinating material on cognitive development. The research paper was a great learning experience.",
            source: "PSYC 2200 - Developmental Psychology",
        },
    ];

    const manyItems = [
        ...sampleItems,
        {
            href: "/courses/PHYS-2415",
            text: "Tough course but the lab component is excellent. TAs are very helpful during office hours.",
            source: "PHYS 2415 - General Physics II",
        },
        {
            href: "/courses/BIOL-3010",
            text: "Dr. Smith is passionate about genetics. The textbook is a must-read for supplementing lectures.",
            source: "BIOL 3010 - Genetics and Molecular Biology",
        },
        {
            href: "/courses/HIST-2001",
            text: "Eye-opening survey of American history. The primary source readings are especially valuable.",
            source: "HIST 2001 - US History since 1865",
        },
        {
            href: "/courses/CHEM-1610",
            text: "Well-structured course with clear expectations. Exam study guides are very representative.",
            source: "CHEM 1610 - Introductory Chemistry I",
        },
        {
            href: "/courses/ARCH-2010",
            text: "Beautiful studio environment. Critiques are constructive and push you to improve your designs.",
            source: "ARCH 2010 - Design Fundamentals",
        },
    ];

    const fewItems = [
        {
            href: "/courses/CS-2150",
            text: "A rite of passage for CS majors. Prepare to spend a lot of time in the lab.",
            source: "CS 2150 - Program & Data Representation",
        },
        {
            href: "/courses/MDST-3703",
            text: "Creative and thought-provoking. Professor encourages experimentation with digital media.",
            source: "MDST 3703 - Digital Media Production",
        },
    ];
</script>

<Story name="Default" args={{ items: sampleItems, speed: "normal" }}>
    {#snippet template(args: Props)}
        <div class="w-full max-w-5xl">
            <LandingReviewMarquee {...args} />
        </div>
    {/snippet}
</Story>

<Story name="ManyItems" args={{ items: manyItems, speed: "normal" }}>
    {#snippet template(args: Props)}
        <div class="w-full max-w-5xl">
            <LandingReviewMarquee {...args} />
        </div>
    {/snippet}
</Story>

<Story name="FewItems" args={{ items: fewItems, speed: "normal" }}>
    {#snippet template(args: Props)}
        <div class="w-full max-w-5xl">
            <LandingReviewMarquee {...args} />
        </div>
    {/snippet}
</Story>

<Story name="PausedOnFocus" args={{ items: sampleItems, speed: "slow" }}>
    {#snippet template(args: Props)}
        <div class="w-full max-w-5xl">
            <p class="mb-2 text-sm text-[var(--fg-muted)]">
                Tab to a review card to pause the animation. Hovering does not
                pause it.
            </p>
            <LandingReviewMarquee {...args} />
        </div>
    {/snippet}
</Story>

<Story name="Empty" args={{ items: [], speed: "normal" }}>
    {#snippet template(args: Props)}
        <div class="w-full max-w-5xl">
            <p class="mb-2 text-sm text-[var(--fg-muted)]">
                No items provided — the marquee renders nothing.
            </p>
            <LandingReviewMarquee {...args} />
        </div>
    {/snippet}
</Story>
