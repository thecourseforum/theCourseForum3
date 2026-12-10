<script context="module" lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DeleteProfileModal from "./DeleteProfileModal.svelte";
    import type { ComponentProps } from "svelte";

    const { Story } = defineMeta({
        title: "account/DeleteProfileModal",
        component: DeleteProfileModal,
        tags: ["autodocs"],
    });

    type Args = ComponentProps<typeof DeleteProfileModal>;
</script>

<Story
    name="Closed"
    args={{ isOpen: false, onClose: () => {}, onConfirm: () => {} }}
>
    {#snippet template(args: Args)}
        <div class="p-4 text-sm text-[var(--fg-muted)]">
            <p>Modal is closed — nothing visible.</p>
        </div>
        <DeleteProfileModal {...args} />
    {/snippet}
</Story>

<Story
    name="Open"
    args={{ isOpen: true, onClose: () => {}, onConfirm: () => {} }}
>
    {#snippet template(args: Args)}
        <DeleteProfileModal {...args} />
    {/snippet}
</Story>

<Story
    name="ConfirmingDeletion"
    args={{
        isOpen: true,
        isDeleting: true,
        onClose: () => {},
        onConfirm: () => {},
    }}
>
    {#snippet template(args: Args)}
        <DeleteProfileModal {...args} />
    {/snippet}
</Story>

<Story
    name="BackdropClickDismiss"
    args={{
        isOpen: true,
        onClose: () => alert("onClose called"),
        onConfirm: () => {},
    }}
>
    {#snippet template(args: Args)}
        <div class="p-2 text-xs text-[var(--fg-muted)]">
            Click the backdrop to trigger onClose (shows alert)
        </div>
        <DeleteProfileModal {...args} />
    {/snippet}
</Story>
