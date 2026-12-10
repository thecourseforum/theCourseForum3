<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import type { ComponentProps } from "svelte";
    import Badge from "./Badge.svelte";

    const { Story } = defineMeta({
        title: "ui/Badge",
        component: Badge,
        tags: ["autodocs"],
    });

    type Props = ComponentProps<typeof Badge>;
</script>

<Story name="DefaultNeutral">
    {#snippet template(args: Props, _context: unknown)}
        {@const { children: _, ...rest } = args}
        <Badge {...rest}>Default</Badge>
    {/snippet}
</Story>

<Story name="PrimaryBlue" args={{ variant: "primary" }}>
    {#snippet template(args: Props, _context: unknown)}
        {@const { children: _, ...rest } = args}
        <Badge {...rest}>Primary</Badge>
    {/snippet}
</Story>

<Story name="AccentOrange" args={{ variant: "accent" }}>
    {#snippet template(args: Props, _context: unknown)}
        {@const { children: _, ...rest } = args}
        <Badge {...rest}>Accent</Badge>
    {/snippet}
</Story>

<Story name="SuccessGreen" args={{ variant: "success" }}>
    {#snippet template(args: Props, _context: unknown)}
        {@const { children: _, ...rest } = args}
        <Badge {...rest}>Success</Badge>
    {/snippet}
</Story>

<Story name="WarningYellow" args={{ variant: "warning" }}>
    {#snippet template(args: Props, _context: unknown)}
        {@const { children: _, ...rest } = args}
        <Badge {...rest}>Warning</Badge>
    {/snippet}
</Story>

<Story name="DangerRed" args={{ variant: "danger" }}>
    {#snippet template(args: Props, _context: unknown)}
        {@const { children: _, ...rest } = args}
        <Badge {...rest}>Danger</Badge>
    {/snippet}
</Story>

<Story name="DarkModeVariants">
    {#snippet template(_args: Props, _context: unknown)}
        <div class="flex flex-col gap-6">
            <div class="rounded-xl bg-[var(--bg-elevated)] p-6">
                <h4 class="mb-3 text-sm font-medium text-[var(--fg-muted)]">
                    Light Mode
                </h4>
                <div class="flex flex-wrap gap-2">
                    <Badge>Default</Badge>
                    <Badge variant="primary">Primary</Badge>
                    <Badge variant="accent">Accent</Badge>
                    <Badge variant="success">Success</Badge>
                    <Badge variant="warning">Warning</Badge>
                    <Badge variant="danger">Danger</Badge>
                </div>
            </div>
            <div data-theme="dark" class="rounded-xl bg-stone-900 p-6">
                <h4 class="mb-3 text-sm font-medium text-stone-400">
                    Dark Mode
                </h4>
                <div class="flex flex-wrap gap-2">
                    <Badge>Default</Badge>
                    <Badge variant="primary">Primary</Badge>
                    <Badge variant="accent">Accent</Badge>
                    <Badge variant="success">Success</Badge>
                    <Badge variant="warning">Warning</Badge>
                    <Badge variant="danger">Danger</Badge>
                </div>
            </div>
        </div>
    {/snippet}
</Story>
