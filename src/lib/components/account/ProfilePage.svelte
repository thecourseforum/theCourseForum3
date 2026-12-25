<script lang="ts">
    import type { MePersonalization } from "$lib/types/me";
    import { ANONYMOUS_ME } from "$lib/types/me";
    import PageContainer from "$lib/components/layout/PageContainer.svelte";
    import ProfileCard from "./ProfileCard.svelte";
    import DeleteProfileModal from "./DeleteProfileModal.svelte";

    export interface UserProfile {
        firstName: string;
        lastName: string;
        graduationYear: string;
    }

    let {
        user = { firstName: "", lastName: "", graduationYear: "" },
        formErrors = {},
        saving = false,
        onDelete,
        me = ANONYMOUS_ME,
    }: {
        user?: UserProfile;
        formErrors?: Record<string, string>;
        saving?: boolean;
        onDelete?: () => void;
        me?: MePersonalization;
    } = $props();

    let deleteModalOpen = $state(false);
    let isDeleting = $state(false);

    let isAuthenticated = $derived(me.isAuthenticated);

    function handleDeleteClick() {
        deleteModalOpen = true;
    }

    function handleDeleteClose() {
        deleteModalOpen = false;
    }

    function handleDeleteConfirm() {
        isDeleting = true;
        onDelete?.();
    }
</script>

<PageContainer size="narrow" class="py-8">
    <section aria-labelledby="profile-page-heading">
        {#if isAuthenticated}
            <h1
                id="profile-page-heading"
                class="mb-6 text-2xl font-semibold text-[var(--fg)]"
            >
                My Profile
            </h1>

            <div class="flex justify-center">
                <ProfileCard
                    firstName={user.firstName}
                    lastName={user.lastName}
                    graduationYear={user.graduationYear}
                    errors={formErrors}
                    submitting={saving}
                    onDeleteClick={handleDeleteClick}
                    {me}
                />
            </div>

            <DeleteProfileModal
                isOpen={deleteModalOpen}
                onClose={handleDeleteClose}
                onConfirm={handleDeleteConfirm}
                {isDeleting}
            />
        {:else}
            <div class="py-16 text-center">
                <h1
                    id="profile-page-heading"
                    class="mb-2 text-2xl font-semibold text-[var(--fg)]"
                >
                    Profile
                </h1>
                <p class="text-sm text-[var(--fg-muted)]">
                    Please sign in to view your profile.
                </p>
            </div>
        {/if}
    </section>
</PageContainer>
