<script lang="ts">
    import type { Snippet } from "svelte";
    import type { MePersonalization } from "$lib/types/me";
    import { ANONYMOUS_ME } from "$lib/types/me";
    import AppHeader from "$lib/components/layout/AppHeader.svelte";
    import AppFooter from "$lib/components/layout/AppFooter.svelte";
    import Alert from "$lib/components/ui/Alert.svelte";
    import Modal from "$lib/components/ui/Modal.svelte";

    interface FlashMessage {
        variant: "info" | "success" | "warning" | "danger";
        title?: string;
        description: string;
        dismissible?: boolean;
    }

    let {
        me = ANONYMOUS_ME,
        mode = "courses",
        currentRoute = undefined,
        signInHref = undefined,
        showSearch = true,
        searchQuery = "",
        showAd = false,
        messages = [],
        modalOpen = false,
        modalId = "app-modal",
        modalTitle = undefined,
        modalSize = "default",
        children,
        ad = undefined,
        modalContent = undefined,
        modalFooter = undefined,
        onModalClose = undefined,
    }: {
        me?: MePersonalization;
        mode?: "courses" | "clubs";
        currentRoute?: string;
        signInHref?: string;
        showSearch?: boolean;
        searchQuery?: string;
        showAd?: boolean;
        messages?: FlashMessage[];
        modalOpen?: boolean;
        modalId?: string;
        modalTitle?: string;
        modalSize?: "sm" | "default" | "lg" | "xl" | "full";
        children: Snippet;
        ad?: Snippet;
        modalContent?: Snippet;
        modalFooter?: Snippet;
        onModalClose?: () => void;
    } = $props();
</script>

<div class="flex min-h-screen flex-col bg-bg">
    <AppHeader
        {currentRoute}
        {signInHref}
        {showSearch}
        {searchQuery}
        {mode}
        {me}
    />

    {#if messages.length > 0}
        <div
            class="mx-auto w-full max-w-[80rem] px-4 sm:px-6 lg:px-8 pt-4 space-y-3"
        >
            {#each messages as message, i (i)}
                <Alert
                    variant={message.variant}
                    title={message.title}
                    description={message.description}
                    dismissible={message.dismissible ?? true}
                />
            {/each}
        </div>
    {/if}

    {#if showAd}
        <div class="mx-auto w-full max-w-[80rem] px-4 sm:px-6 lg:px-8 pt-4">
            <div
                class="flex items-center justify-center rounded-xl border border-border bg-bg-muted p-4 text-sm text-fg-subtle"
                role="complementary"
                aria-label="Advertisement"
            >
                {#if ad}
                    {@render ad()}
                {:else}
                    <!-- Leaderboard ad slot -->
                {/if}
            </div>
        </div>
    {/if}

    <main id="main-content" class="flex-1">
        {@render children()}
    </main>

    <AppFooter {mode} />

    {#if modalContent}
        <Modal
            open={modalOpen}
            id={modalId}
            title={modalTitle}
            size={modalSize}
            onclose={onModalClose}
            footer={modalFooter}
        >
            {@render modalContent()}
        </Modal>
    {/if}
</div>
