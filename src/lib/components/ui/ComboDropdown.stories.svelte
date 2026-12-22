<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ComboDropdown from "./ComboDropdown.svelte";

    const { Story } = defineMeta({
        title: "ui/ComboDropdown",
        component: ComboDropdown,
        tags: ["autodocs"],
    });

    const semesterChoices = [
        { value: "", label: "Any" },
        { value: "fall-2025", label: "Fall 2025" },
        { value: "spring-2025", label: "Spring 2025" },
        { value: "fall-2024", label: "Fall 2024" },
        { value: "spring-2024", label: "Spring 2024" },
    ];

    const subjectChoices = [
        { value: "CS", label: "Computer Science" },
        { value: "MATH", label: "Mathematics" },
        { value: "ECON", label: "Economics" },
        { value: "PHYS", label: "Physics" },
        { value: "ENGL", label: "English" },
        { value: "HIST", label: "History" },
    ];
</script>

<Story name="ClosedWithPlaceholder">
    <div class="w-64">
        <ComboDropdown
            name="semester"
            choices={semesterChoices}
            placeholder="Select a semester..."
            ariaLabel="Semester"
        />
    </div>
</Story>

<Story name="ClosedWithSelection">
    <div class="w-64">
        <ComboDropdown
            name="semester"
            choices={semesterChoices}
            selected="fall-2025"
            placeholder="Select a semester..."
            ariaLabel="Semester"
        />
    </div>
</Story>

<Story name="OpenWithAllOptions">
    <div class="w-64">
        <p class="mb-2 text-xs text-[var(--fg-muted)]">
            Click the input to open the dropdown with all options visible.
        </p>
        <ComboDropdown
            name="subject"
            choices={subjectChoices}
            placeholder="Type to search subjects..."
            ariaLabel="Subject"
            mnemonicSearch={true}
        />
    </div>
</Story>

<Story name="FilteredResults">
    <div class="w-64">
        <p class="mb-2 text-xs text-[var(--fg-muted)]">
            Type "math" or "cs" to see filtered results with mnemonic search.
        </p>
        <ComboDropdown
            name="subject"
            choices={subjectChoices}
            placeholder="Type to filter..."
            ariaLabel="Subject filter"
            mnemonicSearch={true}
        />
    </div>
</Story>

<Story name="NoMatches">
    <div class="w-64">
        <p class="mb-2 text-xs text-[var(--fg-muted)]">
            Type something that does not match any option (e.g. "xyz").
        </p>
        <ComboDropdown
            name="empty"
            choices={[
                { value: "a", label: "Alpha" },
                { value: "b", label: "Beta" },
            ]}
            placeholder="Try typing 'xyz'..."
            ariaLabel="No matches demo"
        />
    </div>
</Story>

<Story name="SubmitOnSelect">
    <div class="w-64">
        <p class="mb-2 text-xs text-[var(--fg-muted)]">
            Selecting an option will auto-submit the parent form.
        </p>
        <form
            onsubmit={(e) => {
                e.preventDefault();
                alert("Form submitted!");
            }}
        >
            <ComboDropdown
                name="semester"
                choices={semesterChoices}
                placeholder="Pick to submit..."
                ariaLabel="Semester (submit on select)"
                submitOnSelect={true}
            />
        </form>
    </div>
</Story>
