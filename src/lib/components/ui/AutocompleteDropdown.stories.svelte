<script context="module" lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import type { ComponentProps } from "svelte";
    import AutocompleteDropdown from "./AutocompleteDropdown.svelte";

    const { Story } = defineMeta({
        title: "ui/AutocompleteDropdown",
        component: AutocompleteDropdown,
        tags: ["autodocs"],
    });

    type StoryArgs = Partial<ComponentProps<typeof AutocompleteDropdown>>;
</script>

<Story
    name="HiddenDefault"
    args={{
        visible: false,
        items: [],
        emptyText: "No results found.",
        action: "navigate",
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="relative w-80">
            <AutocompleteDropdown {...args} />
            <p class="text-sm text-[var(--fg-muted)]">
                Dropdown is hidden (visible=false)
            </p>
        </div>
    {/snippet}
</Story>

<Story
    name="CoursesAndInstructors"
    args={{
        visible: true,
        emptyText: "No results found.",
        action: "navigate",
        groups: [
            {
                label: "Courses",
                hint: "Arrow keys to select",
                items: [
                    {
                        type: "course",
                        code: "CS 1110",
                        title: "Intro to Programming",
                        href: "/course/cs/1110",
                    },
                    {
                        type: "course",
                        code: "CS 2100",
                        title: "Data Structures & Algorithms",
                        href: "/course/cs/2100",
                    },
                    {
                        type: "course",
                        code: "CS 3240",
                        title: "Advanced Software Development",
                        href: "/course/cs/3240",
                    },
                ],
            },
            {
                label: "Instructors",
                items: [
                    {
                        type: "instructor",
                        title: "Mark Sherriff",
                        href: "/instructor/1",
                    },
                    {
                        type: "instructor",
                        title: "Luther Tychonievich",
                        href: "/instructor/2",
                    },
                ],
            },
        ],
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="relative w-80">
            <AutocompleteDropdown {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="CoursesOnly"
    args={{
        visible: true,
        emptyText: "No results found.",
        action: "navigate",
        groups: [
            {
                label: "Courses",
                hint: "Arrow keys to select",
                items: [
                    {
                        type: "course",
                        code: "ECON 2010",
                        title: "Principles of Economics",
                        href: "/course/econ/2010",
                    },
                    {
                        type: "course",
                        code: "ECON 3010",
                        title: "Intermediate Microeconomics",
                        href: "/course/econ/3010",
                    },
                ],
            },
        ],
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="relative w-80">
            <AutocompleteDropdown {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="ClubsMode"
    args={{
        visible: true,
        emptyText: "No clubs found.",
        action: "navigate",
        groups: [
            {
                label: "Clubs",
                hint: "Arrow keys to select",
                items: [
                    { type: "club", title: "Chess Club", href: "/clubs/chess" },
                    {
                        type: "club",
                        title: "Robotics Club",
                        href: "/clubs/robotics",
                    },
                    {
                        type: "club",
                        title: "Debate Society",
                        href: "/clubs/debate",
                    },
                ],
            },
        ],
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="relative w-80">
            <AutocompleteDropdown {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="EmptyNoResults"
    args={{
        visible: true,
        items: [],
        groups: [],
        emptyText: "No matches found. Try a different search.",
        action: "navigate",
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="relative w-80">
            <AutocompleteDropdown {...args} />
        </div>
    {/snippet}
</Story>

<Story
    name="SingleGroup"
    args={{
        visible: true,
        emptyText: "No results found.",
        action: "review",
        groups: [
            {
                label: "Instructors",
                hint: "Select to review",
                items: [
                    {
                        type: "instructor",
                        title: "Aaron Bloomfield",
                        href: "/instructor/5",
                    },
                    {
                        type: "instructor",
                        title: "Robbie Hott",
                        href: "/instructor/6",
                    },
                    {
                        type: "instructor",
                        title: "Nathan Brunelle",
                        href: "/instructor/7",
                    },
                    {
                        type: "instructor",
                        title: "Tom Horton",
                        href: "/instructor/8",
                    },
                ],
            },
        ],
    }}
>
    {#snippet template(args: StoryArgs)}
        <div class="relative w-80">
            <AutocompleteDropdown {...args} />
        </div>
    {/snippet}
</Story>
