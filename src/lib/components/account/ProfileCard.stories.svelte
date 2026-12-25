<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ProfileCard from "./ProfileCard.svelte";
    import type { ComponentProps } from "svelte";

    const { Story } = defineMeta({
        title: "account/ProfileCard",
        component: ProfileCard,
        tags: ["autodocs"],
    });

    type Args = ComponentProps<typeof ProfileCard>;
</script>

<Story
    name="Default"
    args={{
        firstName: "Jane",
        lastName: "Doe",
        graduationYear: "2025",
        onDeleteClick: () => console.log("delete clicked"),
    }}
>
    {#snippet template(args: Args, _context: unknown)}
        <div class="p-8 bg-[var(--bg)]">
            <ProfileCard {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="WithErrors"
    args={{
        firstName: "",
        lastName: "",
        graduationYear: "abcd",
        errors: {
            firstName: "First name is required.",
            lastName: "Last name is required.",
            graduationYear: "Must be a valid year.",
        },
        onDeleteClick: () => console.log("delete clicked"),
    }}
>
    {#snippet template(args: Args, _context: unknown)}
        <div class="p-8 bg-[var(--bg)]">
            <ProfileCard {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="Submitting"
    args={{
        firstName: "Jane",
        lastName: "Doe",
        graduationYear: "2025",
        submitting: true,
        onDeleteClick: () => console.log("delete clicked"),
    }}
>
    {#snippet template(args: Args, _context: unknown)}
        <div class="p-8 bg-[var(--bg)]">
            <ProfileCard {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="HoverSaveButton"
    args={{
        firstName: "Jane",
        lastName: "Doe",
        graduationYear: "2025",
        onDeleteClick: () => console.log("delete clicked"),
    }}
>
    {#snippet template(args: Args, _context: unknown)}
        <div class="p-8 bg-[var(--bg)]">
            <p class="text-xs text-[var(--fg-muted)] mb-4">
                Hover over Save Changes to see hover state
            </p>
            <ProfileCard {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="HoverDeleteButton"
    args={{
        firstName: "Jane",
        lastName: "Doe",
        graduationYear: "2025",
        onDeleteClick: () => alert("onDeleteClick fired"),
    }}
>
    {#snippet template(args: Args, _context: unknown)}
        <div class="p-8 bg-[var(--bg)]">
            <p class="text-xs text-[var(--fg-muted)] mb-4">
                Hover over Delete Account to see underline; click fires alert
            </p>
            <ProfileCard {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="Anonymous"
    args={{
        firstName: "",
        lastName: "",
        graduationYear: "",
        onDeleteClick: () => console.log("delete clicked"),
    }}
>
    {#snippet template(args: Args, _context: unknown)}
        <div class="p-8 bg-[var(--bg)]">
            <ProfileCard {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="Personalized"
    args={{
        firstName: "Alex",
        lastName: "Smith",
        graduationYear: "2026",
        me: {
            isAuthenticated: true,
            user: {
                id: 1,
                firstName: "Alex",
                lastName: "Smith",
                email: "alex@example.com",
                graduationYear: "2026",
            },
            votes: {},
            ownedReviewIds: new Set(),
        },
        onDeleteClick: () => console.log("delete clicked"),
    }}
>
    {#snippet template(args: Args, _context: unknown)}
        <div class="p-8 bg-[var(--bg)]">
            <ProfileCard {...args} />
        </div>
    {/snippet}
</Story>
