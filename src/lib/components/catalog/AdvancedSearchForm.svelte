<script lang="ts">
    import { untrack } from "svelte";
    import { SvelteSet } from "svelte/reactivity";
    import ComboDropdown from "$lib/components/ui/ComboDropdown.svelte";
    import Field from "$lib/components/ui/forms/Field.svelte";
    import FormField from "$lib/components/ui/forms/FormField.svelte";

    export interface AdvancedSearchValues {
        semester?: string;
        school?: string;
        subject?: string;
        sort?: string;
        discipline?: string;
        days?: string;
        course_number?: string;
        title?: string;
        min_gpa?: string;
        component?: string;
        instructor?: string;
        description?: string;
        units_min?: string;
        units_max?: string;
        open_sections?: string;
        start_time?: string;
        end_time?: string;
    }

    let {
        action,
        semesterChoices,
        schoolChoices,
        subjectChoices,
        sortChoices,
        disciplineChoices,
        daysChoices,
        values = {},
        hasAdvancedParams = false,
    }: {
        action: string;
        semesterChoices: Array<[string, string]>;
        schoolChoices: Array<[string, string]>;
        subjectChoices: Array<[string, string]>;
        sortChoices: Array<[string, string]>;
        disciplineChoices: Array<[string, string]>;
        daysChoices: Array<[string, string]>;
        values?: AdvancedSearchValues;
        hasAdvancedParams?: boolean;
    } = $props();

    let advancedOpen = $state(untrack(() => hasAdvancedParams));

    function toChoices(
        pairs: Array<[string, string]>,
    ): Array<{ value: string; label: string }> {
        return pairs.map(([value, label]) => ({ value, label }));
    }

    const semesterOpts = $derived(toChoices(semesterChoices));
    const schoolOpts = $derived(toChoices(schoolChoices));
    const subjectOpts = $derived(toChoices(subjectChoices));
    const sortOpts = $derived(toChoices(sortChoices));
    const disciplineOpts = $derived(toChoices(disciplineChoices));

    let selectedSemester = $state(untrack(() => values.semester ?? ""));
    let selectedSchool = $state(untrack(() => values.school ?? ""));
    let selectedSubject = $state(untrack(() => values.subject ?? ""));
    let selectedSort = $state(untrack(() => values.sort ?? ""));

    let courseNumber = $state(untrack(() => values.course_number ?? ""));
    let titleValue = $state(untrack(() => values.title ?? ""));
    let minGpa = $state(untrack(() => values.min_gpa ?? ""));
    let componentValue = $state(untrack(() => values.component ?? ""));
    let instructorValue = $state(untrack(() => values.instructor ?? ""));
    let descriptionValue = $state(untrack(() => values.description ?? ""));
    let unitsMin = $state(untrack(() => values.units_min ?? ""));
    let unitsMax = $state(untrack(() => values.units_max ?? ""));
    let openSections = $state(untrack(() => values.open_sections === "on"));
    let startTime = $state(untrack(() => values.start_time ?? ""));
    let endTime = $state(untrack(() => values.end_time ?? ""));

    let resetVersion = $state(0);
    let validationAttempted = $state(false);
    let unitsError = $state<string | undefined>();
    let timeError = $state<string | undefined>();

    function validateRanges(form: HTMLFormElement): boolean {
        const data = new FormData(form);
        const min = String(data.get("units_min") ?? "").trim();
        const max = String(data.get("units_max") ?? "").trim();
        const start = String(data.get("start_time") ?? "");
        const end = String(data.get("end_time") ?? "");
        unitsError =
            min && max && Number(min) > Number(max)
                ? "please make sure the max units are greater than or equal to the min units"
                : undefined;
        timeError =
            start && end && start >= end
                ? "please make sure the end time is later than the start time"
                : undefined;
        return !unitsError && !timeError;
    }

    function handleSubmit(event: SubmitEvent) {
        validationAttempted = true;
        if (!validateRanges(event.currentTarget as HTMLFormElement)) {
            event.preventDefault();
            advancedOpen = true;
        }
    }

    let selectedDaysSet = $state<Set<string>>(
        untrack(
            () => new SvelteSet((values.days ?? "").split(",").filter(Boolean)),
        ),
    );

    let selectedDisciplinesSet = $state<Set<string>>(
        untrack(
            () =>
                new SvelteSet(
                    (values.discipline ?? "").split(",").filter(Boolean),
                ),
        ),
    );

    const inputClass =
        "h-9 bg-[var(--bg-muted)] text-[var(--fg)] placeholder-[var(--fg-subtle)]";

    function toggleDay(value: string) {
        const next = new SvelteSet(selectedDaysSet);
        if (next.has(value)) {
            next.delete(value);
        } else {
            next.add(value);
        }
        selectedDaysSet = next;
    }

    function toggleDiscipline(value: string) {
        const next = new SvelteSet(selectedDisciplinesSet);
        if (next.has(value)) {
            next.delete(value);
        } else {
            next.add(value);
        }
        selectedDisciplinesSet = next;
    }

    function clearFilters() {
        selectedSemester = "";
        selectedSchool = "";
        selectedSubject = "";
        selectedSort = "";
        courseNumber = "";
        titleValue = "";
        minGpa = "";
        componentValue = "";
        instructorValue = "";
        descriptionValue = "";
        unitsMin = "";
        unitsMax = "";
        openSections = false;
        startTime = "";
        endTime = "";
        selectedDaysSet = new SvelteSet();
        selectedDisciplinesSet = new SvelteSet();
        validationAttempted = false;
        unitsError = undefined;
        timeError = undefined;
        // Remount controls that keep their own input/search state, including
        // fields whose parent value was already empty before the user typed.
        resetVersion += 1;
    }

    let daysHiddenValue = $derived(
        Array.from(selectedDaysSet).filter(Boolean).join(","),
    );
    let disciplineHiddenValue = $derived(
        Array.from(selectedDisciplinesSet).filter(Boolean).join(","),
    );
</script>

{#key resetVersion}
    <form
        {action}
        method="GET"
        class="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6"
        aria-label="Advanced course search"
        onsubmit={handleSubmit}
        oninput={(event) => {
            if (validationAttempted) validateRanges(event.currentTarget);
        }}
    >
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Field id="search-semester" label="Term">
                <ComboDropdown
                    name="semester"
                    choices={semesterOpts}
                    bind:selected={selectedSemester}
                    placeholder="Any term"
                    ariaLabel="Filter by term"
                    inputId="search-semester"
                    submitOnSelect={false}
                />
            </Field>

            <Field id="search-school" label="Department">
                <ComboDropdown
                    name="school"
                    choices={schoolOpts}
                    bind:selected={selectedSchool}
                    placeholder="Any department"
                    ariaLabel="Filter by department"
                    inputId="search-school"
                    submitOnSelect={false}
                />
            </Field>

            <Field id="id_min_gpa" label="Min GPA">
                {#snippet children(fieldProps)}
                    <input
                        id={fieldProps.id}
                        type="number"
                        name="min_gpa"
                        bind:value={minGpa}
                        placeholder="0.0 - 4.0"
                        min="0"
                        max="4"
                        step="0.1"
                        aria-invalid={fieldProps.invalid}
                        aria-describedby={fieldProps.describedBy}
                        class="h-9 w-full rounded border border-[var(--border)] bg-[var(--bg-muted)] px-3 text-sm text-[var(--fg)] placeholder-[var(--fg-subtle)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/15"
                    />
                {/snippet}
            </Field>
        </div>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Field id="search-subject" label="Subject">
                <ComboDropdown
                    name="subject"
                    choices={subjectOpts}
                    bind:selected={selectedSubject}
                    placeholder="Any subject"
                    ariaLabel="Filter by subject"
                    inputId="search-subject"
                    mnemonicSearch={true}
                    submitOnSelect={false}
                />
            </Field>

            <FormField
                id="id_course_number"
                label="Course Number"
                name="course_number"
                type="text"
                bind:value={courseNumber}
                placeholder="e.g. 31, 3100"
                {inputClass}
            />

            <FormField
                id="id_title"
                label="Title"
                name="title"
                type="text"
                bind:value={titleValue}
                placeholder="Enter a course title"
                {inputClass}
            />
        </div>

        <div>
            <button
                type="button"
                class="inline-flex items-center gap-1 rounded text-sm font-medium text-[var(--primary)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
                aria-expanded={advancedOpen}
                aria-controls="advanced-filters"
                onclick={() => (advancedOpen = !advancedOpen)}
            >
                <svg
                    class="h-4 w-4 transition-transform {advancedOpen
                        ? 'rotate-90'
                        : ''}"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2"
                    aria-hidden="true"
                >
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        d="M9 5l7 7-7 7"
                    />
                </svg>
                Advanced
            </button>
        </div>

        <div id="advanced-filters" class="space-y-4" hidden={!advancedOpen}>
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <FormField
                    id="id_component"
                    label="Component"
                    name="component"
                    type="text"
                    bind:value={componentValue}
                    placeholder="e.g. Lecture, Lab"
                    {inputClass}
                />

                <FormField
                    id="id_instructor"
                    label="Instructor"
                    name="instructor"
                    type="text"
                    bind:value={instructorValue}
                    placeholder="Instructor name"
                    {inputClass}
                />

                <Field id="search-sort" label="Sort By">
                    <ComboDropdown
                        name="sort"
                        choices={sortOpts}
                        bind:selected={selectedSort}
                        placeholder="Default"
                        ariaLabel="Sort results by"
                        inputId="search-sort"
                        submitOnSelect={false}
                    />
                </Field>
            </div>

            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <Field id="units-range" label="Units" error={unitsError}>
                    {#snippet children(fieldProps)}
                        <div class="flex items-center gap-2">
                            <input
                                id="units-range"
                                type="text"
                                name="units_min"
                                aria-label="Minimum units"
                                aria-invalid={fieldProps.invalid}
                                aria-describedby={fieldProps.describedBy}
                                bind:value={unitsMin}
                                placeholder="Min"
                                class="h-9 w-full rounded border {unitsError
                                    ? 'border-red-500'
                                    : 'border-[var(--border)]'} bg-[var(--bg-muted)] px-3 text-sm text-[var(--fg)] placeholder-[var(--fg-subtle)] {unitsError
                                    ? 'focus:border-red-500'
                                    : 'focus:border-[var(--primary)]'} focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/15"
                            />
                            <span class="text-sm text-[var(--fg-muted)]"
                                >&ndash;</span
                            >
                            <input
                                type="text"
                                name="units_max"
                                aria-label="Maximum units"
                                aria-invalid={fieldProps.invalid}
                                aria-describedby={fieldProps.describedBy}
                                bind:value={unitsMax}
                                placeholder="Max"
                                class="h-9 w-full rounded border {unitsError
                                    ? 'border-red-500'
                                    : 'border-[var(--border)]'} bg-[var(--bg-muted)] px-3 text-sm text-[var(--fg)] placeholder-[var(--fg-subtle)] {unitsError
                                    ? 'focus:border-red-500'
                                    : 'focus:border-[var(--primary)]'} focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/15"
                            />
                        </div>
                    {/snippet}
                </Field>

                <FormField
                    id="id_description"
                    label="Description"
                    name="description"
                    type="text"
                    bind:value={descriptionValue}
                    placeholder="Search within description"
                    {inputClass}
                />

                <Field id="open-sections" label="Open Sections">
                    <label
                        class="inline-flex h-9 cursor-pointer items-center gap-2 text-sm text-[var(--fg)]"
                    >
                        <input
                            id="open-sections"
                            type="checkbox"
                            name="open_sections"
                            checked={openSections}
                            onchange={() => (openSections = !openSections)}
                            class="h-4 w-4 rounded border-[var(--border)] text-[var(--primary)] focus:ring-[var(--ring)]"
                        />
                        <span>Open sections only</span>
                    </label>
                </Field>
            </div>

            <Field id="discipline" label="Discipline">
                <input
                    type="hidden"
                    name="discipline"
                    value={disciplineHiddenValue}
                />
                <div class="flex flex-wrap gap-3">
                    {#each disciplineOpts as opt (opt.value)}
                        <label
                            class="inline-flex cursor-pointer items-center gap-1.5 text-sm text-[var(--fg)]"
                        >
                            <input
                                type="checkbox"
                                checked={selectedDisciplinesSet.has(opt.value)}
                                onchange={() => toggleDiscipline(opt.value)}
                                class="h-4 w-4 rounded border-[var(--border)] text-[var(--primary)] focus:ring-[var(--ring)]"
                            />
                            <span>{opt.label}</span>
                        </label>
                    {/each}
                </div>
            </Field>

            <Field id="days-times" label="Days &amp; Times" error={timeError}>
                <input type="hidden" name="days" value={daysHiddenValue} />
                <div class="flex flex-wrap items-end gap-4">
                    <div class="flex flex-wrap gap-3">
                        {#each daysChoices as [value, label] (value)}
                            <label
                                class="inline-flex cursor-pointer items-center gap-1.5 text-sm text-[var(--fg)]"
                            >
                                <input
                                    type="checkbox"
                                    checked={selectedDaysSet.has(value)}
                                    onchange={() => toggleDay(value)}
                                    class="h-4 w-4 rounded border-[var(--border)] text-[var(--primary)] focus:ring-[var(--ring)]"
                                />
                                <span>{label}</span>
                            </label>
                        {/each}
                    </div>
                    <div class="flex items-center gap-2">
                        <FormField
                            id="id_start_time"
                            label="Start"
                            name="start_time"
                            invalid={!!timeError}
                            describedBy={timeError
                                ? "days-times-error"
                                : undefined}
                            type="time"
                            bind:value={startTime}
                            labelClass="text-xs text-[var(--fg-muted)]"
                            contentClass="space-y-1"
                            inputClass="h-9 bg-[var(--bg-muted)] text-[var(--fg)] px-2"
                        />
                        <FormField
                            id="id_end_time"
                            label="End"
                            name="end_time"
                            invalid={!!timeError}
                            describedBy={timeError
                                ? "days-times-error"
                                : undefined}
                            type="time"
                            bind:value={endTime}
                            labelClass="text-xs text-[var(--fg-muted)]"
                            contentClass="space-y-1"
                            inputClass="h-9 bg-[var(--bg-muted)] text-[var(--fg)] px-2"
                        />
                    </div>
                </div>
            </Field>
        </div>

        <div class="flex items-center gap-3 pt-2">
            <button
                type="submit"
                class="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--primary)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
            >
                Search Classes
            </button>
            <a
                href={action}
                onclick={clearFilters}
                class="rounded-lg px-4 py-2 text-sm font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--fg)]"
            >
                Clear
            </a>
        </div>
    </form>
{/key}
