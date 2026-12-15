<script context="module" lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Breadcrumb from "./Breadcrumb.svelte";

    const { Story } = defineMeta({
        title: "ui/Breadcrumb",
        component: Breadcrumb,
        tags: ["autodocs"],
    });
</script>

<Story
    name="SingleCurrent"
    args={{
        items: [{ label: "Home" }],
    }}
/>

<Story
    name="TwoLevels"
    args={{
        items: [{ label: "Home", href: "/" }, { label: "Courses" }],
    }}
/>

<Story
    name="ThreeLevels"
    args={{
        items: [
            { label: "Home", href: "/" },
            { label: "Courses", href: "/courses" },
            { label: "CS 1110" },
        ],
    }}
/>

<Story
    name="LongLabels"
    args={{
        items: [
            { label: "Home", href: "/" },
            {
                label: "School of Engineering and Applied Science",
                href: "/schools/seas",
            },
            {
                label: "Department of Computer Science",
                href: "/schools/seas/cs",
            },
            {
                label: "Advanced Topics in Distributed Systems and Cloud Computing",
            },
        ],
    }}
/>

<Story name="HoverState">
    <div class="p-4">
        <p class="mb-3 text-sm text-[var(--fg-muted)]">
            Hover over the links to see the hover state transition.
        </p>
        <Breadcrumb
            items={[
                { label: "Home", href: "/" },
                { label: "Courses", href: "/courses" },
                { label: "Computer Science", href: "/courses/cs" },
                { label: "CS 3240" },
            ]}
        />
    </div>
</Story>
