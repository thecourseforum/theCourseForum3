<script context="module">
    import { defineMeta } from "@storybook/sveltekit";

    const { Story } = defineMeta({
        title: "Smoke/_Smoke",
        tags: ["autodocs"],
    });
</script>

<Story name="Default">
    <div class="p-4 font-sans">
        <h1 class="text-2xl font-bold" style="color: var(--primary);">
            Smoke Test
        </h1>
        <p class="mt-2" style="color: var(--fg-muted);">
            If you can see this with Inter font and blue heading, the theme is
            working.
        </p>
    </div>
</Story>
