<script lang="ts">
    import Button from "$lib/components/ui/Button.svelte";
    import Modal from "$lib/components/ui/Modal.svelte";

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

    function handleClose() {
        if (!isDeleting) onClose();
    }
</script>

<Modal
    open={isOpen}
    id="delete-profile"
    title="Delete Profile"
    size="sm"
    onclose={handleClose}
>
    <div class="text-center">
        <div
            class="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-950"
        >
            <svg
                class="h-6 w-6 text-danger"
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
        <p class="text-sm text-fg-muted">
            <strong>This action cannot be undone.</strong> Your account and everything
            you posted will be hidden, and you won't be able to use the account again.
            We keep the records permanently.
        </p>
        <p class="mt-2 text-sm text-fg-muted">
            Are you sure you want to delete your profile?
        </p>
    </div>
    {#snippet footer()}
        <div class="flex justify-end gap-3">
            <Button
                variant="secondary"
                disabled={isDeleting}
                onclick={handleClose}
            >
                Cancel
            </Button>
            <Button
                variant="danger"
                disabled={isDeleting}
                loading={isDeleting}
                onclick={onConfirm}
            >
                {isDeleting ? "Deleting..." : "Yes, Delete My Profile"}
            </Button>
        </div>
    {/snippet}
</Modal>
