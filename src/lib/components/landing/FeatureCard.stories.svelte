<script context="module" lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import FeatureCard from "./FeatureCard.svelte";
    import type { ComponentProps } from "svelte";

    const { Story } = defineMeta({
        title: "landing/FeatureCard",
        component: FeatureCard,
        tags: ["autodocs"],
    });

    type Args = ComponentProps<typeof FeatureCard>;
</script>

{#snippet template(args: Args)}
    <div class="max-w-sm">
        <FeatureCard {...args} />
    </div>
{/snippet}

{#snippet hoverTemplate(args: Args)}
    <div class="max-w-sm">
        <p class="mb-2 text-sm text-[var(--fg-muted)]">
            Hover over the card to see the hover state:
        </p>
        <FeatureCard {...args} />
    </div>
{/snippet}

<Story
    name="BrowseCard"
    {template}
    args={{
        href: "/browse",
        icon: "search",
        title: "Browse Courses",
        description:
            "Search and filter thousands of courses by department, instructor, and more.",
        requiresAuth: false,
    }}
/>

<Story
    name="ScheduleCardAuthenticated"
    {template}
    args={{
        href: "/schedule",
        icon: "calendar",
        title: "Build Your Schedule",
        description:
            "Plan your semester with our interactive schedule builder.",
        requiresAuth: false,
    }}
/>

<Story
    name="ScheduleCardUnauthenticated"
    {template}
    args={{
        href: "/login",
        icon: "calendar",
        title: "Build Your Schedule",
        description:
            "Plan your semester with our interactive schedule builder.",
        requiresAuth: true,
        loginMessage: "Sign in to build your schedule",
    }}
/>

<Story
    name="ReviewCard"
    {template}
    args={{
        href: "/review",
        icon: "edit",
        title: "Write a Review",
        description:
            "Share your experience and help other students choose courses.",
        requiresAuth: true,
        loginMessage: "Sign in to write a review",
    }}
/>

<Story
    name="HoverState"
    template={hoverTemplate}
    args={{
        href: "/browse",
        icon: "search",
        title: "Browse Courses",
        description:
            "Search and filter thousands of courses by department, instructor, and more.",
        requiresAuth: false,
    }}
/>
