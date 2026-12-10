<script module lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import type { ComponentProps } from "svelte";
    import AboutPage from "./AboutPage.svelte";
    import type { MemberInfo } from "./AboutPage.svelte";

    const { Story } = defineMeta({
        title: "about/AboutPage",
        component: AboutPage,
        tags: ["autodocs"],
    });

    type Props = ComponentProps<typeof AboutPage>;

    const sampleExecutive: MemberInfo[] = [
        {
            name: "Sarah Chen",
            initials: "SC",
            role: "President",
            classYear: "2025",
            githubUsername: "sarahchen",
        },
        {
            name: "James Park",
            initials: "JP",
            role: "Vice President",
            classYear: "2025",
        },
        {
            name: "Olivia Martinez",
            initials: "OM",
            role: "Treasurer",
            classYear: "2026",
        },
    ];

    const sampleEngineering: MemberInfo[] = [
        {
            name: "Alex Kim",
            initials: "AK",
            role: "Tech Lead",
            classYear: "2025",
            githubUsername: "alexkim",
        },
        {
            name: "Priya Patel",
            initials: "PP",
            role: "Backend Developer",
            classYear: "2026",
            githubUsername: "priyap",
        },
        {
            name: "Marcus Johnson",
            initials: "MJ",
            role: "Frontend Developer",
            classYear: "2026",
        },
        {
            name: "Emily Wang",
            initials: "EW",
            role: "Full Stack Developer",
            classYear: "2027",
            githubUsername: "emilyw",
        },
    ];

    const sampleDesign: MemberInfo[] = [
        {
            name: "Zoe Taylor",
            initials: "ZT",
            role: "Design Lead",
            classYear: "2025",
        },
        {
            name: "Daniel Lee",
            initials: "DL",
            role: "UI Designer",
            classYear: "2026",
        },
    ];

    const sampleMarketing: MemberInfo[] = [
        {
            name: "Rachel Green",
            initials: "RG",
            role: "Marketing Lead",
            classYear: "2025",
        },
        {
            name: "Tyler Brooks",
            initials: "TB",
            role: "Content Writer",
            classYear: "2027",
        },
    ];

    const sampleFounders: MemberInfo[] = [
        {
            name: "David Wilson",
            initials: "DW",
            role: "Co-Founder",
            classYear: "2007",
            githubUsername: "dwilson",
        },
        {
            name: "Michael Torres",
            initials: "MT",
            role: "Co-Founder",
            classYear: "2007",
        },
    ];

    const sampleContributors = [
        {
            group_name: "Fall 2024 Contributors",
            members: [
                {
                    name: "Liam Foster",
                    initials: "LF",
                    role: "Developer",
                    classYear: "2026",
                    githubUsername: "liamf",
                },
                {
                    name: "Sophia Adams",
                    initials: "SA",
                    role: "Developer",
                    classYear: "2027",
                },
                {
                    name: "Noah Clark",
                    initials: "NC",
                    role: "Designer",
                    classYear: "2026",
                },
            ] as MemberInfo[],
        },
        {
            group_name: "Spring 2024 Contributors",
            members: [
                {
                    name: "Isabella Nguyen",
                    initials: "IN",
                    role: "Developer",
                    classYear: "2025",
                },
                {
                    name: "Ethan Brown",
                    initials: "EB",
                    role: "Developer",
                    classYear: "2026",
                    githubUsername: "ethanbr",
                },
            ] as MemberInfo[],
        },
    ];
</script>

{#snippet template(args: Props)}
    <AboutPage {...args} />
{/snippet}

<Story
    name="TeamTabDefault"
    {template}
    args={{
        executiveTeam: sampleExecutive,
        engineeringTeam: sampleEngineering,
        designTeam: sampleDesign,
        marketingTeam: sampleMarketing,
        founders: sampleFounders,
        contributors: sampleContributors,
    }}
/>

<Story
    name="HistoryTab"
    args={{
        executiveTeam: sampleExecutive,
        engineeringTeam: sampleEngineering,
        designTeam: sampleDesign,
        marketingTeam: sampleMarketing,
        founders: sampleFounders,
        contributors: sampleContributors,
    }}
>
    {#snippet template(args: Props)}
        <AboutPage {...args} />
    {/snippet}
</Story>

<Story
    name="ContributorsTab"
    args={{
        executiveTeam: sampleExecutive,
        engineeringTeam: sampleEngineering,
        designTeam: sampleDesign,
        marketingTeam: sampleMarketing,
        founders: sampleFounders,
        contributors: sampleContributors,
    }}
>
    {#snippet template(args: Props)}
        <AboutPage {...args} />
    {/snippet}
</Story>

<Story
    name="SponsorsTab"
    args={{
        executiveTeam: sampleExecutive,
        engineeringTeam: sampleEngineering,
        designTeam: sampleDesign,
        marketingTeam: sampleMarketing,
        founders: sampleFounders,
        contributors: sampleContributors,
    }}
>
    {#snippet template(args: Props)}
        <AboutPage {...args} />
    {/snippet}
</Story>

<Story
    name="EmptyContributors"
    {template}
    args={{
        executiveTeam: sampleExecutive,
        engineeringTeam: sampleEngineering,
        designTeam: sampleDesign,
        marketingTeam: sampleMarketing,
        founders: sampleFounders,
        contributors: [],
    }}
/>

<Story
    name="MobileLayout"
    args={{
        executiveTeam: sampleExecutive,
        engineeringTeam: sampleEngineering,
        designTeam: sampleDesign,
        marketingTeam: sampleMarketing,
        founders: sampleFounders,
        contributors: sampleContributors,
    }}
>
    {#snippet template(args: Props)}
        <div class="max-w-[375px]">
            <AboutPage {...args} />
        </div>
    {/snippet}
</Story>
