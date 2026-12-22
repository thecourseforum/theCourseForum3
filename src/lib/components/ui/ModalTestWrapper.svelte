<script lang="ts">
    import Modal from "./Modal.svelte";

    let {
        open = true,
        id = "test-modal",
        title = undefined,
        size = "default",
        closeOnBackdrop = true,
        ariaLabelledBy = undefined,
        bodyText = "Modal body content",
        showFooter = false,
        footerText = "",
        onclose = undefined,
    }: {
        open?: boolean;
        id?: string;
        title?: string;
        size?: "sm" | "default" | "lg" | "xl" | "full";
        closeOnBackdrop?: boolean;
        ariaLabelledBy?: string;
        bodyText?: string;
        showFooter?: boolean;
        footerText?: string;
        onclose?: () => void;
    } = $props();
</script>

{#if showFooter}
    <Modal
        {open}
        {id}
        {title}
        {size}
        {closeOnBackdrop}
        {ariaLabelledBy}
        {onclose}
    >
        <p>{bodyText}</p>
        {#snippet footer()}
            <p>{footerText}</p>
        {/snippet}
    </Modal>
{:else}
    <Modal
        {open}
        {id}
        {title}
        {size}
        {closeOnBackdrop}
        {ariaLabelledBy}
        {onclose}
    >
        <p>{bodyText}</p>
    </Modal>
{/if}
