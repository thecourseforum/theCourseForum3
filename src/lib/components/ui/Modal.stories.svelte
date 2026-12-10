<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Modal from "./Modal.svelte";

    const { Story } = defineMeta({
        title: "ui/Modal",
        component: Modal,
        tags: ["autodocs"],
    });
</script>

<Story
    name="DefaultClosed"
    args={{
        open: false,
        id: "modal-closed",
        title: "Closed Modal",
        size: "default",
    }}
>
    {#snippet template(args)}
        <Modal {...args}>
            <p class="text-[var(--fg)]">
                This modal is closed and should not be visible.
            </p>
        </Modal>
        <p class="text-sm text-[var(--fg-muted)]">
            The modal is closed. Nothing is rendered.
        </p>
    {/snippet}
</Story>

<Story
    name="OpenWithTitle"
    args={{ open: true, id: "modal-title", title: "Welcome", size: "default" }}
>
    {#snippet template(args)}
        <Modal {...args}>
            <p class="text-[var(--fg)]">
                This is a default-sized modal with a title in the header and a
                close button.
            </p>
        </Modal>
    {/snippet}
</Story>

<Story
    name="SmallConfirmDialog"
    args={{
        open: true,
        id: "modal-confirm",
        title: "Confirm Action",
        size: "sm",
    }}
>
    {#snippet template(args)}
        <Modal {...args}>
            <p class="text-sm text-[var(--fg)]">
                Are you sure you want to delete this item? This action cannot be
                undone.
            </p>
            {#snippet footer()}
                <div class="flex justify-end gap-3">
                    <button
                        class="rounded px-4 py-2 text-sm font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--bg-hover)]"
                        >Cancel</button
                    >
                    <button
                        class="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-500"
                        >Delete</button
                    >
                </div>
            {/snippet}
        </Modal>
    {/snippet}
</Story>

<Story
    name="LargeFormDialog"
    args={{ open: true, id: "modal-form", title: "Edit Profile", size: "lg" }}
>
    {#snippet template(args)}
        <Modal {...args}>
            <form class="space-y-4">
                <div>
                    <label
                        for="name"
                        class="mb-1 block text-sm font-medium text-[var(--fg)]"
                        >Name</label
                    >
                    <input
                        id="name"
                        type="text"
                        class="h-10 w-full rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-sm outline-none focus:border-[var(--ring)] focus:ring-3 focus:ring-blue-500/15"
                        placeholder="Your name"
                    />
                </div>
                <div>
                    <label
                        for="email"
                        class="mb-1 block text-sm font-medium text-[var(--fg)]"
                        >Email</label
                    >
                    <input
                        id="email"
                        type="email"
                        class="h-10 w-full rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-sm outline-none focus:border-[var(--ring)] focus:ring-3 focus:ring-blue-500/15"
                        placeholder="you@example.com"
                    />
                </div>
                <div>
                    <label
                        for="bio"
                        class="mb-1 block text-sm font-medium text-[var(--fg)]"
                        >Bio</label
                    >
                    <textarea
                        id="bio"
                        class="min-h-24 w-full rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none focus:border-[var(--ring)] focus:ring-3 focus:ring-blue-500/15"
                        placeholder="Tell us about yourself"></textarea>
                </div>
            </form>
            {#snippet footer()}
                <div class="flex justify-end gap-3">
                    <button
                        class="rounded px-4 py-2 text-sm font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--bg-hover)]"
                        >Cancel</button
                    >
                    <button
                        class="rounded bg-blue-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600"
                        >Save Changes</button
                    >
                </div>
            {/snippet}
        </Modal>
    {/snippet}
</Story>

<Story
    name="FullscreenModal"
    args={{ open: true, id: "modal-full", title: "Full Screen", size: "full" }}
>
    {#snippet template(args)}
        <Modal {...args}>
            <div class="flex h-64 items-center justify-center">
                <p class="text-lg text-[var(--fg-muted)]">
                    Full-screen modal content area
                </p>
            </div>
        </Modal>
    {/snippet}
</Story>

<Story
    name="ScrollableBody"
    args={{
        open: true,
        id: "modal-scroll",
        title: "Terms of Service",
        size: "default",
    }}
>
    {#snippet template(args)}
        <Modal {...args}>
            <div class="space-y-4 text-sm text-[var(--fg)]">
                <p>
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed
                    do eiusmod tempor incididunt ut labore et dolore magna
                    aliqua. Ut enim ad minim veniam, quis nostrud exercitation
                    ullamco laboris.
                </p>
                <p>
                    Duis aute irure dolor in reprehenderit in voluptate velit
                    esse cillum dolore eu fugiat nulla pariatur. Excepteur sint
                    occaecat cupidatat non proident.
                </p>
                <p>
                    Sed ut perspiciatis unde omnis iste natus error sit
                    voluptatem accusantium doloremque laudantium, totam rem
                    aperiam, eaque ipsa quae ab illo inventore veritatis.
                </p>
                <p>
                    Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut
                    odit aut fugit, sed quia consequuntur magni dolores eos qui
                    ratione voluptatem sequi nesciunt.
                </p>
                <p>
                    Neque porro quisquam est, qui dolorem ipsum quia dolor sit
                    amet, consectetur, adipisci velit, sed quia non numquam eius
                    modi tempora incidunt ut labore et dolore magnam aliquam
                    quaerat voluptatem.
                </p>
                <p>
                    Ut enim ad minima veniam, quis nostrum exercitationem ullam
                    corporis suscipit laboriosam, nisi ut aliquid ex ea commodi
                    consequatur.
                </p>
                <p>
                    Quis autem vel eum iure reprehenderit qui in ea voluptate
                    velit esse quam nihil molestiae consequatur, vel illum qui
                    dolorem eum fugiat quo voluptas nulla pariatur.
                </p>
                <p>
                    At vero eos et accusamus et iusto odio dignissimos ducimus
                    qui blanditiis praesentium voluptatum deleniti atque
                    corrupti quos dolores et quas molestias.
                </p>
            </div>
            {#snippet footer()}
                <div class="flex justify-end">
                    <button
                        class="rounded bg-blue-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600"
                        >I Agree</button
                    >
                </div>
            {/snippet}
        </Modal>
    {/snippet}
</Story>

<Story
    name="CenteredContent"
    args={{ open: true, id: "modal-centered", size: "sm" }}
>
    {#snippet template(args)}
        <Modal {...args}>
            <div class="flex flex-col items-center py-4 text-center">
                <div
                    class="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30"
                >
                    <svg
                        class="h-6 w-6 text-green-600 dark:text-green-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        stroke-width="2"
                    >
                        <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M5 13l4 4L19 7"
                        />
                    </svg>
                </div>
                <h3 class="mb-2 text-lg font-semibold text-[var(--fg)]">
                    Success!
                </h3>
                <p class="text-sm text-[var(--fg-muted)]">
                    Your review has been submitted successfully.
                </p>
            </div>
            {#snippet footer()}
                <div class="flex justify-center">
                    <button
                        class="rounded bg-blue-500 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600"
                        >Done</button
                    >
                </div>
            {/snippet}
        </Modal>
    {/snippet}
</Story>
