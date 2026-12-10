<script lang="ts">
    let {
        isOpen = false,
        onClose,
        onConfirm,
        isDeleting = false,
    }: {
        isOpen: boolean;
        onClose: () => void;
        onConfirm: () => void;
        isDeleting?: boolean;
    } = $props();

    function handleBackdropClick(e: MouseEvent) {
        if (e.target === e.currentTarget && !isDeleting) {
            onClose();
        }
    }

    function handleKeydown(e: KeyboardEvent) {
        if (e.key === "Escape" && !isDeleting) {
            onClose();
        }
    }
</script>

{#if isOpen}
    <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm dark:bg-black/70"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-profile-title"
        tabindex="-1"
        onclick={handleBackdropClick}
        onkeydown={handleKeydown}
    >
        <div
            class="mx-4 w-full max-w-sm rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] shadow-xl"
        >
            <!-- Header -->
            <div class="p-6 pb-2 text-center">
                <div
                    class="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-950"
                >
                    <svg
                        class="h-6 w-6 text-[var(--danger)]"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke-width="2"
                        stroke="currentColor"
                        aria-hidden="true"
                    >
                        <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
                        />
                    </svg>
                </div>
                <h2
                    id="delete-profile-title"
                    class="text-lg font-semibold text-[var(--fg)]"
                >
                    Delete Profile
                </h2>
                <p class="mt-2 text-sm text-[var(--fg-muted)]">
                    <strong>This action cannot be undone.</strong> All of your reviews
                    and data will be permanently deleted.
                </p>
                <p class="mt-2 text-sm text-[var(--fg-muted)]">
                    Are you sure you want to delete your profile?
                </p>
            </div>

            <!-- Footer / Actions -->
            <div class="flex gap-3 p-6 pt-4">
                <button
                    type="button"
                    class="h-10 flex-1 rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-4 text-sm font-medium text-[var(--fg)] transition-colors duration-150 hover:bg-[var(--bg-hover)] focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                    onclick={onClose}
                    disabled={isDeleting}
                >
                    Cancel
                </button>
                <button
                    type="button"
                    class="h-10 flex-1 rounded bg-red-600 px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-red-500 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                    onclick={onConfirm}
                    disabled={isDeleting}
                >
                    {#if isDeleting}
                        <span class="inline-flex items-center gap-2">
                            <svg
                                class="h-4 w-4 animate-spin"
                                viewBox="0 0 24 24"
                                fill="none"
                                aria-hidden="true"
                            >
                                <circle
                                    class="opacity-25"
                                    cx="12"
                                    cy="12"
                                    r="10"
                                    stroke="currentColor"
                                    stroke-width="4"
                                />
                                <path
                                    class="opacity-75"
                                    fill="currentColor"
                                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                                />
                            </svg>
                            Deleting...
                        </span>
                    {:else}
                        Yes, Delete My Profile
                    {/if}
                </button>
            </div>
        </div>
    </div>
{/if}
