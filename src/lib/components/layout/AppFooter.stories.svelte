<script module lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import type { ComponentProps } from "svelte";
    import AppFooter from "./AppFooter.svelte";

    const { Story } = defineMeta({
        title: "layout/AppFooter",
        component: AppFooter,
        tags: ["autodocs"],
    });

    type Props = ComponentProps<typeof AppFooter>;
</script>

{#snippet template(args: Props)}
    <AppFooter {...args} />
{/snippet}

{#snippet darkTemplate(args: Props)}
    <div data-theme="dark" class="bg-stone-950">
        <AppFooter {...args} />
    </div>
{/snippet}

<Story name="Default" {template} args={{ mode: "courses" }} />

<Story name="DarkTheme" template={darkTemplate} args={{ mode: "courses" }} />
