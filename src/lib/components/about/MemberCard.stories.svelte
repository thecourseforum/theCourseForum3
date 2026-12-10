<script module lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import type { ComponentProps } from "svelte";
    import MemberCard from "./MemberCard.svelte";

    type MemberCardProps = ComponentProps<typeof MemberCard>;

    const { Story } = defineMeta({
        title: "about/MemberCard",
        component: MemberCard,
        tags: ["autodocs"],
    });
</script>

{#snippet storyTemplate(args: MemberCardProps)}
    <div class="w-64">
        <MemberCard {...args} />
    </div>
{/snippet}

{#snippet compactTemplate(args: MemberCardProps)}
    <div class="w-48">
        <MemberCard {...args} />
    </div>
{/snippet}

<Story
    name="WithImage"
    args={{
        name: "Jane Smith",
        initials: "JS",
        imgSrc: "https://i.pravatar.cc/300?img=12",
        role: "Project Lead",
        classYear: "2024",
        githubUsername: "janesmith",
    }}
    template={storyTemplate}
/>

<Story
    name="InitialsFallback"
    args={{
        name: "Michael Chen",
        initials: "MC",
        role: "Backend Developer",
        classYear: "2025",
    }}
    template={storyTemplate}
/>

<Story
    name="WithGitHub"
    args={{
        name: "Sarah Johnson",
        initials: "SJ",
        role: "Frontend Developer",
        classYear: "2024",
        githubUsername: "sarahjohnson",
    }}
    template={storyTemplate}
/>

<Story
    name="WithoutRole"
    args={{
        name: "David Wilson",
        initials: "DW",
        classYear: "2025",
    }}
    template={storyTemplate}
/>

<Story
    name="CompactVariant"
    args={{
        name: "Alex Lee",
        initials: "AL",
        role: "Developer",
        classYear: "2026",
    }}
    template={compactTemplate}
/>

<Story
    name="ImageLoadError"
    args={{
        name: "Taylor Brown",
        initials: "TB",
        imgSrc: "https://invalid-url-that-will-fail.example/photo.jpg",
        role: "Designer",
        classYear: "2024",
    }}
    template={storyTemplate}
/>
