<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import type { ComponentProps } from "svelte";
    import Icon from "./Icon.svelte";
    import ChevronDown from "@lucide/svelte/icons/chevron-down";
    import ExternalLink from "@lucide/svelte/icons/external-link";
    import Globe from "@lucide/svelte/icons/globe";
    import Heart from "@lucide/svelte/icons/heart";
    import Mail from "@lucide/svelte/icons/mail";
    import Moon from "@lucide/svelte/icons/moon";
    import Search from "@lucide/svelte/icons/search";
    import Star from "@lucide/svelte/icons/star";
    import Sun from "@lucide/svelte/icons/sun";
    import User from "@lucide/svelte/icons/user";

    const { Story } = defineMeta({
        title: "ui/Icon",
        component: Icon,
        tags: ["autodocs"],
    });

    type StoryArgs = ComponentProps<typeof Icon>;
</script>

<Story name="SearchIcon" args={{ icon: Search, size: "md" }}>
    {#snippet template(args: StoryArgs)}
        <div class="flex items-center gap-2 p-4">
            <Icon {...args} />
            <span class="text-sm text-[var(--fg-muted)]">Search</span>
        </div>
    {/snippet}
</Story>

<Story name="UserIcon" args={{ icon: User, size: "md" }}>
    {#snippet template(args: StoryArgs)}
        <div class="flex items-center gap-2 p-4">
            <Icon {...args} />
            <span class="text-sm text-[var(--fg-muted)]">User</span>
        </div>
    {/snippet}
</Story>

<Story name="ChevronDown" args={{ icon: ChevronDown, size: "md" }}>
    {#snippet template(args: StoryArgs)}
        <div class="flex items-center gap-2 p-4">
            <Icon {...args} />
            <span class="text-sm text-[var(--fg-muted)]">ChevronDown</span>
        </div>
    {/snippet}
</Story>

<Story name="MoonSun" args={{ icon: Moon, size: "md" }}>
    {#snippet template()}
        <div class="flex items-center gap-4 p-4">
            <div class="flex items-center gap-2">
                <Icon icon={Moon} size="md" />
                <span class="text-sm text-[var(--fg-muted)]">Moon</span>
            </div>
            <div class="flex items-center gap-2">
                <Icon icon={Sun} size="md" />
                <span class="text-sm text-[var(--fg-muted)]">Sun</span>
            </div>
        </div>
    {/snippet}
</Story>

<Story name="SocialIcons" args={{ icon: Globe, size: "md" }}>
    {#snippet template()}
        <div class="flex items-center gap-4 p-4">
            <Icon icon={Globe} size="md" />
            <Icon icon={Mail} size="md" />
            <Icon icon={Heart} size="md" />
            <Icon icon={Star} size="md" />
            <Icon icon={ExternalLink} size="md" />
        </div>
    {/snippet}
</Story>

<Story name="AllSizes" args={{ icon: Search, size: "md" }}>
    {#snippet template()}
        <div class="flex items-center gap-4 p-4">
            <div class="flex flex-col items-center gap-1">
                <Icon icon={Search} size="xs" />
                <span class="text-xs text-[var(--fg-subtle)]">xs (12px)</span>
            </div>
            <div class="flex flex-col items-center gap-1">
                <Icon icon={Search} size="sm" />
                <span class="text-xs text-[var(--fg-subtle)]">sm (16px)</span>
            </div>
            <div class="flex flex-col items-center gap-1">
                <Icon icon={Search} size="md" />
                <span class="text-xs text-[var(--fg-subtle)]">md (20px)</span>
            </div>
            <div class="flex flex-col items-center gap-1">
                <Icon icon={Search} size="lg" />
                <span class="text-xs text-[var(--fg-subtle)]">lg (24px)</span>
            </div>
            <div class="flex flex-col items-center gap-1">
                <Icon icon={Search} size={32} />
                <span class="text-xs text-[var(--fg-subtle)]">32px</span>
            </div>
        </div>
    {/snippet}
</Story>
