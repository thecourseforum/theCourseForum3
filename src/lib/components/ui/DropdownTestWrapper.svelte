<script lang="ts">
    import Dropdown from "./Dropdown.svelte";

    let {
        id = "test-dropdown",
        align = "left",
        open = false,
        triggerAriaLabel = "Toggle menu",
        triggerText = "Open",
    }: {
        id?: string;
        align?: "left" | "right";
        open?: boolean;
        triggerAriaLabel?: string;
        triggerText?: string;
    } = $props();
</script>

<Dropdown {id} {align} bind:open {triggerAriaLabel}>
    {#snippet trigger()}
        <span>{triggerText}</span>
    {/snippet}
    <button role="menuitem">Profile</button>
    <button role="menuitem">Settings</button>
    <button role="menuitem">Log out</button>
</Dropdown>
