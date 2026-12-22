<script lang="ts">
    import type { MePersonalization } from "$lib/types/me";
    import AppLayout from "./AppLayout.svelte";

    interface FlashMessage {
        variant: "info" | "success" | "warning" | "danger";
        title?: string;
        description: string;
        dismissible?: boolean;
    }

    let {
        me = undefined,
        mode = "courses",
        currentRoute = undefined,
        showSearch = true,
        showAd = false,
        messages = [],
        modalOpen = false,
        modalId = "app-modal",
        modalTitle = undefined,
        modalSize = "default",
        childText = "Main Content",
        showAd2 = false,
        adText = "",
        showModal = false,
        modalText = "",
    }: {
        me?: MePersonalization;
        mode?: "courses" | "clubs";
        currentRoute?: string;
        showSearch?: boolean;
        showAd?: boolean;
        messages?: FlashMessage[];
        modalOpen?: boolean;
        modalId?: string;
        modalTitle?: string;
        modalSize?: "sm" | "default" | "lg" | "xl" | "full";
        childText?: string;
        showAd2?: boolean;
        adText?: string;
        showModal?: boolean;
        modalText?: string;
    } = $props();
</script>

{#if showModal}
    <AppLayout
        {me}
        {mode}
        {currentRoute}
        {showSearch}
        {showAd}
        {messages}
        {modalOpen}
        {modalId}
        {modalTitle}
        {modalSize}
    >
        <div data-testid="page-content">{childText}</div>
        {#snippet modalContent()}
            <p data-testid="modal-content">{modalText}</p>
        {/snippet}
    </AppLayout>
{:else if showAd2}
    <AppLayout
        {me}
        {mode}
        {currentRoute}
        {showSearch}
        {showAd}
        {messages}
        {modalOpen}
        {modalId}
        {modalTitle}
        {modalSize}
    >
        <div data-testid="page-content">{childText}</div>
        {#snippet ad()}
            <span data-testid="ad-content">{adText}</span>
        {/snippet}
    </AppLayout>
{:else}
    <AppLayout
        {me}
        {mode}
        {currentRoute}
        {showSearch}
        {showAd}
        {messages}
        {modalOpen}
        {modalId}
        {modalTitle}
        {modalSize}
    >
        <div data-testid="page-content">{childText}</div>
    </AppLayout>
{/if}
