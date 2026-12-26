<script lang="ts">
    import type { Snippet } from "svelte";

    import PageContainer from "$lib/components/layout/PageContainer.svelte";
    import Card from "$lib/components/ui/Card.svelte";

    let {
        title,
        subtitle,
        contentSlot,
    }: {
        title: string;
        subtitle: string;
        contentSlot: Snippet;
    } = $props();
</script>

<PageContainer as="article" size="narrow" class="py-10 sm:py-8 lg:px-8">
    <header class="mb-8">
        <h1 class="text-3xl font-bold text-fg">{title}</h1>
        <p class="mt-2 text-sm text-fg-muted">{subtitle}</p>
    </header>

    <Card as="section" padding="lg" shadow={true}>
        <div
            class="prose prose-sm max-w-none text-fg [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-fg [&_h2]:mt-6 [&_h2]:mb-3 [&_h3]:text-base [&_h3]:font-medium [&_h3]:text-fg [&_h3]:mt-4 [&_h3]:mb-2 [&_p]:text-sm [&_p]:leading-relaxed [&_p]:text-fg-muted [&_p]:mb-4 [&_ul]:text-sm [&_ul]:text-fg-muted [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-4 [&_a]:text-primary [&_a]:underline [&_a]:hover:opacity-80 [&_a]:focus-visible:ring-2 [&_a]:focus-visible:ring-ring [&_a]:focus-visible:ring-offset-2 [&_a]:rounded-sm"
        >
            {@render contentSlot()}
        </div>
    </Card>
</PageContainer>
