<script module lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import type { ComponentProps } from "svelte";
    import AboutTabs from "./AboutTabs.svelte";

    const { Story } = defineMeta({
        title: "about/AboutTabs",
        component: AboutTabs,
        tags: ["autodocs"],
    });

    type Props = ComponentProps<typeof AboutTabs>;
</script>

{#snippet template(args: Props)}
    <AboutTabs {...args} />
{/snippet}

<Story
    name="HistoryActive"
    {template}
    args={{
        activeTab: "history",
        onTabChange: (tab) => console.log("tab:", tab),
    }}
/>

<Story
    name="TeamActive"
    {template}
    args={{ activeTab: "team", onTabChange: (tab) => console.log("tab:", tab) }}
/>

<Story
    name="ContributorsActive"
    {template}
    args={{
        activeTab: "contributors",
        onTabChange: (tab) => console.log("tab:", tab),
    }}
/>

<Story
    name="SponsorsActive"
    {template}
    args={{
        activeTab: "sponsors",
        onTabChange: (tab) => console.log("tab:", tab),
    }}
/>

<Story
    name="MobileWrap"
    args={{
        activeTab: "history",
        onTabChange: (tab) => console.log("tab:", tab),
    }}
>
    {#snippet template(args: Props)}
        <div class="max-w-[320px]">
            <AboutTabs {...args} />
        </div>
    {/snippet}
</Story>
