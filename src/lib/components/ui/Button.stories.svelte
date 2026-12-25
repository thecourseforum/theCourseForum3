<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Button from "./Button.svelte";
    import Icon from "./Icon.svelte";
    import Search from "@lucide/svelte/icons/search";

    const { Story } = defineMeta({
        title: "ui/Button",
        component: Button,
        tags: ["autodocs"],
    });
</script>

<Story name="PrimaryDefault" args={{ variant: "primary", size: "md" }}>
    {#snippet template(args)}
        <Button {...args}>Click me</Button>
    {/snippet}
</Story>

<Story
    name="PrimaryLoading"
    args={{ variant: "primary", size: "md", loading: true }}
>
    {#snippet template(args)}
        <Button {...args}>Saving...</Button>
    {/snippet}
</Story>

<Story name="SecondaryOutlined" args={{ variant: "secondary", size: "md" }}>
    {#snippet template(args)}
        <Button {...args}>Cancel</Button>
    {/snippet}
</Story>

<Story name="GhostMinimal" args={{ variant: "ghost", size: "md" }}>
    {#snippet template(args)}
        <Button {...args}>Ghost Action</Button>
    {/snippet}
</Story>

<Story name="DangerDestructive" args={{ variant: "danger", size: "md" }}>
    {#snippet template(args)}
        <Button {...args}>Delete</Button>
    {/snippet}
</Story>

<Story
    name="IconOnlySmall"
    args={{
        variant: "ghost",
        size: "sm",
        iconOnly: true,
        "aria-label": "Search",
    }}
>
    {#snippet template(args)}
        <Button {...args}>
            <Icon icon={Search} size="sm" />
        </Button>
    {/snippet}
</Story>

<Story
    name="FullWidthLarge"
    args={{ variant: "primary", size: "lg", fullWidth: true }}
>
    {#snippet template(args)}
        <div class="max-w-md">
            <Button {...args}>Full Width Button</Button>
        </div>
    {/snippet}
</Story>

<Story
    name="LinkVariant"
    args={{ variant: "link", size: "md", href: "/example" }}
>
    {#snippet template(args)}
        <Button {...args}>Learn more</Button>
    {/snippet}
</Story>

<Story
    name="DisabledState"
    args={{ variant: "primary", size: "md", disabled: true }}
>
    {#snippet template(args)}
        <Button {...args}>Disabled</Button>
    {/snippet}
</Story>

<Story name="AccentHighlighted" args={{ variant: "accent", size: "md" }}>
    {#snippet template(args)}
        <Button {...args}>Accent Action</Button>
    {/snippet}
</Story>
