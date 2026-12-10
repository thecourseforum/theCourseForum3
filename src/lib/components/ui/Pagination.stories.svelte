<script module lang="ts">
    import { defineMeta } from "@storybook/sveltekit";
    import type { ComponentProps } from "svelte";
    import Pagination from "./Pagination.svelte";

    const { Story } = defineMeta({
        title: "ui/Pagination",
        component: Pagination,
        tags: ["autodocs"],
    });

    type PaginationProps = ComponentProps<typeof Pagination>;
</script>

<Story
    name="HiddenSinglePage"
    args={{
        currentPage: 1,
        totalPages: 1,
        baseHref: "/courses",
        ariaLabel: "Course results pagination",
        onPageChange: (p) => console.log("Page:", p),
    }}
>
    {#snippet template(args: PaginationProps)}
        <div class="p-4 font-sans">
            <p class="text-sm text-[var(--fg-muted)]">
                Single page: pagination is hidden (nothing renders).
            </p>
            <Pagination {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="FirstPageActive"
    args={{
        currentPage: 1,
        totalPages: 10,
        baseHref: "/courses",
        ariaLabel: "Course results pagination",
        onPageChange: (p) => console.log("Page:", p),
    }}
>
    {#snippet template(args: PaginationProps)}
        <div class="p-4 font-sans">
            <Pagination {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="MiddlePageWithEllipsis"
    args={{
        currentPage: 5,
        totalPages: 10,
        baseHref: "/courses",
        ariaLabel: "Course results pagination",
        onPageChange: (p) => console.log("Page:", p),
    }}
>
    {#snippet template(args: PaginationProps)}
        <div class="p-4 font-sans">
            <Pagination {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="LastPageActive"
    args={{
        currentPage: 10,
        totalPages: 10,
        baseHref: "/courses",
        ariaLabel: "Course results pagination",
        onPageChange: (p) => console.log("Page:", p),
    }}
>
    {#snippet template(args: PaginationProps)}
        <div class="p-4 font-sans">
            <Pagination {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="FewPagesNoEllipsis"
    args={{
        currentPage: 2,
        totalPages: 4,
        baseHref: "/departments",
        ariaLabel: "Department list pagination",
        onPageChange: (p) => console.log("Page:", p),
    }}
>
    {#snippet template(args: PaginationProps)}
        <div class="p-4 font-sans">
            <Pagination {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="ManyPages"
    args={{
        currentPage: 42,
        totalPages: 100,
        baseHref: "/search",
        anchor: "results",
        ariaLabel: "Search results pagination",
        onPageChange: (p) => console.log("Page:", p),
    }}
>
    {#snippet template(args: PaginationProps)}
        <div class="p-4 font-sans">
            <Pagination {...args} />
        </div>
    {/snippet}
</Story>
