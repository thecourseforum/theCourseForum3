<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import type { ComponentProps } from "svelte";
    import Alert from "./Alert.svelte";

    const { Story } = defineMeta({
        title: "ui/Alert",
        component: Alert,
        tags: ["autodocs"],
    });

    type Props = ComponentProps<typeof Alert>;
</script>

<Story
    name="InfoDefault"
    args={{ variant: "info", description: "This is an informational message." }}
>
    {#snippet template(args: Props, _context: unknown)}
        <Alert {...args} />
    {/snippet}
</Story>

<Story
    name="SuccessWithTitle"
    args={{
        variant: "success",
        title: "Success!",
        description: "Your changes have been saved successfully.",
    }}
>
    {#snippet template(args: Props, _context: unknown)}
        <Alert {...args} />
    {/snippet}
</Story>

<Story
    name="WarningDismissible"
    args={{
        variant: "warning",
        title: "Heads up",
        description: "Your session will expire in 5 minutes.",
        dismissible: true,
    }}
>
    {#snippet template(args: Props, _context: unknown)}
        <Alert {...args} />
    {/snippet}
</Story>

<Story
    name="DangerError"
    args={{
        variant: "danger",
        title: "Error",
        description: "Something went wrong. Please try again later.",
    }}
>
    {#snippet template(args: Props, _context: unknown)}
        <Alert {...args} />
    {/snippet}
</Story>

<Story
    name="LongDescription"
    args={{
        variant: "info",
        title: "Important Notice",
        description:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
    }}
>
    {#snippet template(args: Props, _context: unknown)}
        <Alert {...args} />
    {/snippet}
</Story>

<Story name="DarkMode">
    {#snippet template(_args: Props, _context: unknown)}
        <div class="flex flex-col gap-6">
            <div class="rounded-xl bg-[var(--bg-elevated)] p-6">
                <h4 class="mb-3 text-sm font-medium text-[var(--fg-muted)]">
                    Light Mode
                </h4>
                <div class="flex flex-col gap-3">
                    <Alert
                        variant="info"
                        description="Info alert in light mode."
                    />
                    <Alert
                        variant="success"
                        title="Success"
                        description="Success alert in light mode."
                    />
                    <Alert
                        variant="warning"
                        description="Warning alert in light mode."
                        dismissible
                    />
                    <Alert
                        variant="danger"
                        title="Error"
                        description="Danger alert in light mode."
                    />
                </div>
            </div>
            <div data-theme="dark" class="rounded-xl bg-stone-900 p-6">
                <h4 class="mb-3 text-sm font-medium text-stone-400">
                    Dark Mode
                </h4>
                <div class="flex flex-col gap-3">
                    <Alert
                        variant="info"
                        description="Info alert in dark mode."
                    />
                    <Alert
                        variant="success"
                        title="Success"
                        description="Success alert in dark mode."
                    />
                    <Alert
                        variant="warning"
                        description="Warning alert in dark mode."
                        dismissible
                    />
                    <Alert
                        variant="danger"
                        title="Error"
                        description="Danger alert in dark mode."
                    />
                </div>
            </div>
        </div>
    {/snippet}
</Story>
