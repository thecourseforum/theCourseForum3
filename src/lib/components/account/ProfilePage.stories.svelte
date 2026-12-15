<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ProfilePage from "./ProfilePage.svelte";
    import type { ComponentProps } from "svelte";

    const { Story } = defineMeta({
        title: "account/ProfilePage",
        component: ProfilePage,
        tags: ["autodocs"],
    });

    type Args = ComponentProps<typeof ProfilePage>;

    const authenticatedMe = {
        isAuthenticated: true,
        user: {
            id: 42,
            firstName: "Jane",
            lastName: "Doe",
            email: "jane@virginia.edu",
            graduationYear: "2025",
        },
        votes: {},
        ownedReviewIds: new Set<string>(),
    };

    const anonymousMe = {
        isAuthenticated: false,
        user: null,
        votes: {},
        ownedReviewIds: new Set<string>(),
    };
</script>

<Story
    name="Default"
    args={{
        user: { firstName: "Jane", lastName: "Doe", graduationYear: "2025" },
        me: authenticatedMe,
        onSave: (data) => console.log("save", data),
        onDelete: () => console.log("delete confirmed"),
    }}
>
    {#snippet template(args: Args, _context: unknown)}
        <div class="min-h-screen bg-[var(--bg)]">
            <ProfilePage {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="WithValidationErrors"
    args={{
        user: { firstName: "", lastName: "", graduationYear: "abcd" },
        formErrors: {
            firstName: "First name is required.",
            lastName: "Last name is required.",
            graduationYear: "Must be a valid year.",
        },
        me: authenticatedMe,
        onSave: (data) => console.log("save", data),
        onDelete: () => console.log("delete confirmed"),
    }}
>
    {#snippet template(args: Args, _context: unknown)}
        <div class="min-h-screen bg-[var(--bg)]">
            <ProfilePage {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="FormDirty"
    args={{
        user: { firstName: "Jane", lastName: "Doe", graduationYear: "2025" },
        me: authenticatedMe,
        onSave: (data) => console.log("save", data),
        onDelete: () => console.log("delete confirmed"),
    }}
>
    {#snippet template(args: Args, _context: unknown)}
        <div class="min-h-screen bg-[var(--bg)]">
            <p class="pt-4 text-center text-xs text-[var(--fg-muted)]">
                Edit the form fields to simulate a dirty state
            </p>
            <ProfilePage {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="Saving"
    args={{
        user: { firstName: "Jane", lastName: "Doe", graduationYear: "2025" },
        saving: true,
        me: authenticatedMe,
        onSave: (data) => console.log("save", data),
        onDelete: () => console.log("delete confirmed"),
    }}
>
    {#snippet template(args: Args, _context: unknown)}
        <div class="min-h-screen bg-[var(--bg)]">
            <ProfilePage {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="DeleteModalOpen"
    args={{
        user: { firstName: "Jane", lastName: "Doe", graduationYear: "2025" },
        me: authenticatedMe,
        onSave: (data) => console.log("save", data),
        onDelete: () => console.log("delete confirmed"),
    }}
>
    {#snippet template(args: Args, _context: unknown)}
        <div class="min-h-screen bg-[var(--bg)]">
            <p class="pt-4 text-center text-xs text-[var(--fg-muted)]">
                Click "Delete Account" to open the modal
            </p>
            <ProfilePage {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="LoggedOut"
    args={{
        me: anonymousMe,
    }}
>
    {#snippet template(args: Args, _context: unknown)}
        <div class="min-h-screen bg-[var(--bg)]">
            <ProfilePage {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="LoggedIn"
    args={{
        user: { firstName: "Alex", lastName: "Smith", graduationYear: "2026" },
        me: {
            isAuthenticated: true,
            user: {
                id: 7,
                firstName: "Alex",
                lastName: "Smith",
                email: "asmith@virginia.edu",
                graduationYear: "2026",
            },
            votes: {},
            ownedReviewIds: new Set<string>(),
        },
        onSave: (data) => console.log("save", data),
        onDelete: () => console.log("delete confirmed"),
    }}
>
    {#snippet template(args: Args, _context: unknown)}
        <div class="min-h-screen bg-[var(--bg)]">
            <ProfilePage {...args} />
        </div>
    {/snippet}
</Story>
