<script module lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import type { ComponentProps } from "svelte";
    import SkeletonLoader from "./SkeletonLoader.svelte";

    const { Story } = defineMeta({
        title: "ui/SkeletonLoader",
        component: SkeletonLoader,
        tags: ["autodocs"],
    });

    type Props = ComponentProps<typeof SkeletonLoader>;
</script>

<Story name="SingleTextLine" args={{ variant: "text" }}>
    {#snippet template(args: Props, _context: unknown)}
        <div class="w-64 space-y-2">
            <SkeletonLoader {...args} />
        </div>
    {/snippet}
</Story>

<Story name="MultipleTextLines" args={{ variant: "text", count: 4 }}>
    {#snippet template(args: Props, _context: unknown)}
        <div class="w-80 space-y-3">
            <SkeletonLoader {...args} />
        </div>
    {/snippet}
</Story>

<Story name="TitleSkeleton" args={{ variant: "title", width: "60%" }}>
    {#snippet template(args: Props, _context: unknown)}
        <div class="w-96 space-y-2">
            <SkeletonLoader {...args} />
            <SkeletonLoader variant="text" count={3} />
        </div>
    {/snippet}
</Story>

<Story name="AvatarSkeleton" args={{ variant: "avatar" }}>
    {#snippet template(args: Props, _context: unknown)}
        <div class="flex items-center gap-3">
            <SkeletonLoader {...args} />
            <div class="space-y-2">
                <SkeletonLoader variant="text" width="8rem" />
                <SkeletonLoader variant="text" width="5rem" />
            </div>
        </div>
    {/snippet}
</Story>

<Story name="CardSkeleton" args={{ variant: "card" }}>
    {#snippet template(args: Props, _context: unknown)}
        <div class="w-80">
            <SkeletonLoader {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="CustomDimensions"
    args={{ variant: "text", width: "200px", height: "48px" }}
>
    {#snippet template(args: Props, _context: unknown)}
        <div class="space-y-3">
            <SkeletonLoader {...args} />
            <SkeletonLoader variant="text" width="120px" height="24px" />
            <SkeletonLoader variant="avatar" width="64px" height="64px" />
        </div>
    {/snippet}
</Story>
