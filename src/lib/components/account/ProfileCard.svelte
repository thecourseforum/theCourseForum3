<script lang="ts">
    import type { MePersonalization } from "$lib/types/me";
    import Card from "$lib/components/ui/Card.svelte";
    import FormField from "$lib/components/ui/forms/FormField.svelte";

    export interface ProfileData {
        firstName: string;
        lastName: string;
        graduationYear: string;
    }

    let {
        firstName = "",
        lastName = "",
        graduationYear = "",
        errors = {},
        submitting = false,
        onSave,
        onDeleteClick,
        me = {
            isAuthenticated: false,
            user: null,
            votes: {},
            ownedReviewIds: new Set(),
        },
    }: {
        firstName: string;
        lastName: string;
        graduationYear: string;
        errors?: Record<string, string>;
        submitting?: boolean;
        onSave: (data: ProfileData) => void;
        onDeleteClick: () => void;
        me?: MePersonalization;
    } = $props();

    let editFirstName = $derived(firstName);
    let editLastName = $derived(lastName);
    let editGraduationYear = $derived(graduationYear);

    let displayName = $derived(
        me.isAuthenticated && me.user
            ? `${me.user.firstName} ${me.user.lastName}`.trim() || me.user.email
            : `${firstName} ${lastName}`.trim() || "Anonymous",
    );

    const inputClass =
        "h-10 bg-[var(--bg-elevated)] text-[var(--fg)] placeholder:text-[var(--fg-subtle)]";

    function handleSubmit(e: SubmitEvent) {
        e.preventDefault();
        onSave({
            firstName: editFirstName,
            lastName: editLastName,
            graduationYear: editGraduationYear,
        });
    }
</script>

<Card class="w-full max-w-md overflow-hidden" padding="none" shadow>
    <div
        class="h-40 bg-gradient-to-br from-[var(--primary)] to-blue-700 dark:from-blue-800 dark:to-blue-900"
    ></div>

    <div class="-mt-8 px-8">
        <div
            class="flex h-16 w-16 items-center justify-center rounded-full border-4 border-[var(--bg-elevated)] bg-[var(--bg-muted)] text-lg font-semibold text-[var(--fg-muted)]"
            aria-hidden="true"
        >
            {displayName.charAt(0).toUpperCase()}
        </div>
        <h2 class="mt-2 text-lg font-semibold break-words text-[var(--fg)]">
            {displayName}
        </h2>
    </div>

    <form class="space-y-4 px-8 pt-4 pb-8" onsubmit={handleSubmit}>
        <FormField
            id="profile-first-name"
            label="First Name"
            name="firstName"
            type="text"
            value={editFirstName}
            error={errors.firstName}
            hint="Your name is never public."
            {inputClass}
        />

        <FormField
            id="profile-last-name"
            label="Last Name"
            name="lastName"
            type="text"
            value={editLastName}
            error={errors.lastName}
            {inputClass}
        />

        <FormField
            id="profile-grad-year"
            label="Graduation Year"
            name="graduationYear"
            type="text"
            value={editGraduationYear}
            error={errors.graduationYear}
            {inputClass}
        />

        <div class="flex items-center justify-between pt-2">
            <button
                type="button"
                class="rounded text-sm font-medium text-[var(--danger)] transition-colors duration-150 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
                onclick={onDeleteClick}
            >
                Delete Account
            </button>
            <button
                type="submit"
                disabled={submitting}
                class="h-10 rounded bg-[var(--primary)] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-blue-700"
            >
                {#if submitting}
                    Saving...
                {:else}
                    Save Changes
                {/if}
            </button>
        </div>
    </form>
</Card>
