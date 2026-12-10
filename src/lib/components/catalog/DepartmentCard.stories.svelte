<script module lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import type { ComponentProps } from "svelte";
    import DepartmentCard from "./DepartmentCard.svelte";

    const { Story } = defineMeta({
        title: "catalog/DepartmentCard",
        component: DepartmentCard,
        tags: ["autodocs"],
    });

    type Props = ComponentProps<typeof DepartmentCard>;
</script>

{#snippet template(args: Props)}
    <div class="max-w-sm p-4">
        <DepartmentCard {...args} />
    </div>
{/snippet}

<Story
    name="Default"
    {template}
    args={{ name: "Computer Science", href: "/departments/cs" }}
/>

<Story
    name="Hovered"
    {template}
    args={{ name: "Computer Science", href: "/departments/cs" }}
/>

<Story
    name="FocusVisible"
    {template}
    args={{ name: "Computer Science", href: "/departments/cs" }}
/>

<Story
    name="LongName"
    {template}
    args={{
        name: "Electrical and Computer Engineering with Extended Program Name",
        href: "/departments/ece",
    }}
/>
