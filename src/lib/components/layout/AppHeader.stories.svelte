<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import type { ComponentProps } from "svelte";
    import AppHeader from "./AppHeader.svelte";

    type StoryArgs = ComponentProps<typeof AppHeader>;

    const { Story } = defineMeta({
        title: "layout/AppHeader",
        component: AppHeader,
        tags: ["autodocs"],
    });
</script>

<Story
    name="LoggedOut"
    args={{ currentRoute: "/", showSearch: true, mode: "courses" }}
>
    {#snippet template(args: StoryArgs)}
        <AppHeader {...args} />
    {/snippet}
</Story>

<Story
    name="LoggedIn"
    args={{
        currentRoute: "/browse",
        showSearch: true,
        mode: "courses",
        me: {
            isAuthenticated: true,
            user: {
                id: 1,
                firstName: "Jane",
                lastName: "Doe",
                email: "jd4ab@virginia.edu",
                graduationYear: "2025",
            },
            votes: {},
            ownedReviewIds: new Set(),
        },
    }}
>
    {#snippet template(args: StoryArgs)}
        <AppHeader {...args} />
    {/snippet}
</Story>

<Story
    name="MobileOpen"
    args={{ currentRoute: "/", showSearch: true, mode: "courses" }}
>
    {#snippet template(args: StoryArgs)}
        <div class="mx-auto max-w-sm overflow-hidden rounded-xl border">
            <AppHeader {...args} />
        </div>
        <p class="mt-2 text-center text-xs text-[var(--fg-muted)]">
            Tap the hamburger icon to see the mobile menu.
        </p>
    {/snippet}
</Story>

<Story
    name="SearchFocused"
    args={{ currentRoute: "/browse", showSearch: true, mode: "courses" }}
>
    {#snippet template(args: StoryArgs)}
        <AppHeader {...args} />
    {/snippet}
</Story>

<Story
    name="UserDropdownOpen"
    args={{
        currentRoute: "/",
        showSearch: true,
        mode: "courses",
        me: {
            isAuthenticated: true,
            user: {
                id: 2,
                firstName: "Alex",
                lastName: "Smith",
                email: "as7bc@virginia.edu",
            },
            votes: {},
            ownedReviewIds: new Set(),
        },
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="min-h-[300px]">
            <AppHeader {...args} />
            <p class="mt-4 text-center text-xs text-[var(--fg-muted)]">
                Click the avatar initials to open the user dropdown.
            </p>
        </div>
    {/snippet}
</Story>
