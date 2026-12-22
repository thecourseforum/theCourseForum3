<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import AppLayout from "./AppLayout.svelte";
    import { ANONYMOUS_ME } from "$lib/types/me";
    import type { MePersonalization } from "$lib/types/me";

    const { Story } = defineMeta({
        title: "layout/AppLayout",
        component: AppLayout,
        tags: ["autodocs"],
    });

    const authenticatedMe: MePersonalization = {
        isAuthenticated: true,
        user: {
            id: 1,
            firstName: "Jane",
            lastName: "Doe",
            email: "jd4bc@virginia.edu",
            graduationYear: "2025",
        },
        votes: {},
        ownedReviewIds: new Set(),
    };
</script>

<Story name="DefaultAuthenticated">
    <AppLayout me={authenticatedMe}>
        <div class="mx-auto max-w-[80rem] px-4 sm:px-6 lg:px-8 py-8">
            <h1 class="text-2xl font-semibold text-[var(--fg)]">
                Page Content
            </h1>
            <p class="mt-2 text-[var(--fg-muted)]">
                Authenticated user sees their personalized shell.
            </p>
        </div>
    </AppLayout>
</Story>

<Story name="UnauthenticatedWithMessage">
    <AppLayout
        me={ANONYMOUS_ME}
        messages={[
            {
                variant: "info",
                description: "Sign in to write reviews and track your courses.",
                dismissible: true,
            },
        ]}
    >
        <div class="mx-auto max-w-[80rem] px-4 sm:px-6 lg:px-8 py-8">
            <h1 class="text-2xl font-semibold text-[var(--fg)]">Welcome</h1>
            <p class="mt-2 text-[var(--fg-muted)]">
                Anonymous visitor with an informational flash message.
            </p>
        </div>
    </AppLayout>
</Story>

<Story name="WithLeaderboardAd">
    <AppLayout me={authenticatedMe} showAd={true}>
        <div class="mx-auto max-w-[80rem] px-4 sm:px-6 lg:px-8 py-8">
            <h1 class="text-2xl font-semibold text-[var(--fg)]">
                Browse Courses
            </h1>
            <p class="mt-2 text-[var(--fg-muted)]">
                Page with leaderboard ad slot visible above content.
            </p>
        </div>
        {#snippet ad()}
            <span class="text-xs uppercase tracking-wide">Ad Placeholder</span>
        {/snippet}
    </AppLayout>
</Story>

<Story name="LandingPageNoAd">
    <AppLayout
        me={ANONYMOUS_ME}
        showSearch={false}
        showAd={false}
        currentRoute="/"
    >
        <div
            class="mx-auto max-w-[80rem] px-4 sm:px-6 lg:px-8 py-16 text-center"
        >
            <h1 class="text-4xl font-bold text-[var(--fg)]">theCourseForum</h1>
            <p class="mt-4 text-lg text-[var(--fg-muted)]">
                Course reviews by UVA students, for UVA students.
            </p>
        </div>
    </AppLayout>
</Story>

<Story name="ModalOpenState">
    <AppLayout
        me={authenticatedMe}
        modalOpen={true}
        modalId="example-modal"
        modalTitle="Confirm Action"
    >
        <div class="mx-auto max-w-[80rem] px-4 sm:px-6 lg:px-8 py-8">
            <h1 class="text-2xl font-semibold text-[var(--fg)]">
                Page Behind Modal
            </h1>
        </div>
        {#snippet modalContent()}
            <p class="text-sm text-[var(--fg-muted)]">
                Are you sure you want to proceed with this action?
            </p>
        {/snippet}
    </AppLayout>
</Story>

<Story name="MultipleFlashMessages">
    <AppLayout
        me={authenticatedMe}
        messages={[
            {
                variant: "success",
                title: "Review submitted!",
                description: "Your review for CS 2150 has been published.",
                dismissible: true,
            },
            {
                variant: "warning",
                description: "Your session will expire in 5 minutes.",
                dismissible: true,
            },
            {
                variant: "danger",
                title: "Error",
                description:
                    "Failed to save profile changes. Please try again.",
                dismissible: false,
            },
        ]}
    >
        <div class="mx-auto max-w-[80rem] px-4 sm:px-6 lg:px-8 py-8">
            <h1 class="text-2xl font-semibold text-[var(--fg)]">
                Multiple Alerts
            </h1>
            <p class="mt-2 text-[var(--fg-muted)]">
                Demonstrating stacked flash messages of different variants.
            </p>
        </div>
    </AppLayout>
</Story>
