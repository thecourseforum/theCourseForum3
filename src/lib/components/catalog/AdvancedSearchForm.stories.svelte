<script module lang="ts">
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import AdvancedSearchForm from "./AdvancedSearchForm.svelte";

    const { Story } = defineMeta({
        title: "catalog/AdvancedSearchForm",
        component: AdvancedSearchForm,
        tags: ["autodocs"],
    });

    const semesterChoices: Array<[string, string]> = [
        ["", "Any"],
        ["fall-2025", "Fall 2025"],
        ["spring-2025", "Spring 2025"],
        ["fall-2024", "Fall 2024"],
        ["spring-2024", "Spring 2024"],
    ];

    const schoolChoices: Array<[string, string]> = [
        ["", "Any"],
        ["engr", "School of Engineering"],
        ["arts", "College of Arts & Sciences"],
        ["comm", "McIntire School of Commerce"],
        ["educ", "School of Education"],
    ];

    const subjectChoices: Array<[string, string]> = [
        ["", "Any"],
        ["CS", "Computer Science"],
        ["MATH", "Mathematics"],
        ["ECON", "Economics"],
        ["PHYS", "Physics"],
        ["ENGL", "English"],
    ];

    const sortChoices: Array<[string, string]> = [
        ["", "Default"],
        ["rating", "Rating (High to Low)"],
        ["difficulty", "Difficulty (Low to High)"],
        ["gpa", "GPA (High to Low)"],
        ["number", "Course Number"],
    ];

    const disciplineChoices: Array<[string, string]> = [
        ["", "Any"],
        ["hum", "Humanities"],
        ["soc", "Social Sciences"],
        ["nat", "Natural Sciences"],
        ["eng", "Engineering"],
    ];

    const daysChoices: Array<[string, string]> = [
        ["", "Any"],
        ["mwf", "MWF"],
        ["tr", "TR"],
        ["mw", "MW"],
        ["f", "Friday Only"],
    ];
</script>

<Story name="Empty">
    <div class="max-w-4xl p-4">
        <AdvancedSearchForm
            action="/browse"
            {semesterChoices}
            {schoolChoices}
            {subjectChoices}
            {sortChoices}
            {disciplineChoices}
            {daysChoices}
        />
    </div>
</Story>

<Story name="PartialFill">
    <div class="max-w-4xl p-4">
        <AdvancedSearchForm
            action="/browse"
            {semesterChoices}
            {schoolChoices}
            {subjectChoices}
            {sortChoices}
            {disciplineChoices}
            {daysChoices}
            values={{ semester: "fall-2025", subject: "CS" }}
        />
    </div>
</Story>

<Story name="AdvancedOpen">
    <div class="max-w-4xl p-4">
        <AdvancedSearchForm
            action="/browse"
            {semesterChoices}
            {schoolChoices}
            {subjectChoices}
            {sortChoices}
            {disciplineChoices}
            {daysChoices}
            values={{ sort: "rating" }}
            hasAdvancedParams={true}
        />
    </div>
</Story>

<Story name="FullyFilled">
    <div class="max-w-4xl p-4">
        <AdvancedSearchForm
            action="/browse"
            {semesterChoices}
            {schoolChoices}
            {subjectChoices}
            {sortChoices}
            {disciplineChoices}
            {daysChoices}
            values={{
                semester: "fall-2025",
                school: "engr",
                subject: "CS",
                sort: "rating",
                discipline: "eng",
                days: "mwf",
            }}
            hasAdvancedParams={true}
        />
    </div>
</Story>

<Story name="MobileStacked">
    <div class="max-w-sm p-4">
        <p class="mb-2 text-xs text-[var(--fg-muted)]">
            Narrow viewport simulation: fields stack into a single column.
        </p>
        <AdvancedSearchForm
            action="/browse"
            {semesterChoices}
            {schoolChoices}
            {subjectChoices}
            {sortChoices}
            {disciplineChoices}
            {daysChoices}
            values={{ semester: "spring-2025" }}
            hasAdvancedParams={true}
        />
    </div>
</Story>

<Story name="Loading">
    <div class="pointer-events-none max-w-4xl p-4 opacity-50" aria-busy="true">
        <p class="mb-2 text-xs text-[var(--fg-muted)]">
            Simulated loading state (reduced opacity, no interaction).
        </p>
        <AdvancedSearchForm
            action="/browse"
            {semesterChoices}
            {schoolChoices}
            {subjectChoices}
            {sortChoices}
            {disciplineChoices}
            {daysChoices}
        />
    </div>
</Story>
