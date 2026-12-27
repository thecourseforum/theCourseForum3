<script lang="ts">
    let {
        mode = "course",
        semesters,
        instructors,
        selectedSemester = "",
        selectedInstructor = "",
        disabled = false,
        loading = false,
        onSemesterChange,
        onInstructorChange,
        error,
    }: {
        mode: "course" | "club";
        semesters: Array<{ id: string; label: string }>;
        instructors?: Array<{ id: string; name: string }>;
        selectedSemester?: string;
        selectedInstructor?: string;
        disabled?: boolean;
        loading?: boolean;
        onSemesterChange?: (id: string) => void;
        onInstructorChange?: (id: string) => void;
        error?: string;
    } = $props();

    let instructorDisabled = $derived(
        disabled || !selectedSemester || !instructors,
    );

    let showInstructorField = $derived(mode === "course");

    function handleSemesterChange(event: Event) {
        const target = event.target as HTMLSelectElement;
        onSemesterChange?.(target.value);
    }

    function handleInstructorChange(event: Event) {
        const target = event.target as HTMLSelectElement;
        onInstructorChange?.(target.value);
    }
</script>

<fieldset
    class="grid gap-4 {showInstructorField
        ? 'sm:grid-cols-2'
        : 'sm:grid-cols-1'}"
    {disabled}
    aria-label="{mode === 'course' ? 'Course' : 'Club'} logistics"
>
    <div class="flex flex-col gap-1.5">
        <label
            for="logistics-semester"
            class="text-sm font-medium text-[var(--fg)]"
        >
            {mode === "club" ? "When did you join?" : "When did you take this?"}
        </label>
        <select
            id="logistics-semester"
            class="h-10 w-full appearance-none rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-3 pr-8 text-sm text-[var(--fg)] transition focus:border-[var(--ring)] focus:outline-none focus:ring-3 focus:ring-blue-500/15 disabled:cursor-not-allowed disabled:opacity-50"
            value={selectedSemester}
            onchange={handleSemesterChange}
            disabled={disabled || loading}
            aria-required="true"
        >
            {#if disabled}
                <option value="" disabled>Select a course first</option>
            {:else if loading}
                <option value="" disabled>Loading terms...</option>
            {:else}
                <option value="" disabled>Select term...</option>
                {#each semesters as semester (semester.id)}
                    <option value={semester.id}>{semester.label}</option>
                {/each}
            {/if}
        </select>
    </div>

    {#if showInstructorField}
        <div class="flex flex-col gap-1.5">
            <label
                for="logistics-instructor"
                class="text-sm font-medium text-[var(--fg)]"
            >
                Instructor
            </label>
            <div class="relative">
                <select
                    id="logistics-instructor"
                    class="h-10 w-full appearance-none rounded border text-sm transition focus:border-[var(--ring)] focus:outline-none focus:ring-3 focus:ring-blue-500/15 disabled:cursor-not-allowed disabled:opacity-50 px-3 pr-8 {error
                        ? 'border-[var(--danger)] bg-red-50 dark:bg-red-950/20'
                        : 'border-[var(--border)] bg-[var(--bg-elevated)]'} {instructorDisabled
                        ? 'text-[var(--fg-subtle)]'
                        : 'text-[var(--fg)]'}"
                    value={selectedInstructor}
                    onchange={handleInstructorChange}
                    disabled={instructorDisabled}
                    aria-required="true"
                    aria-invalid={error ? "true" : undefined}
                    aria-describedby={error
                        ? "logistics-instructor-error"
                        : undefined}
                >
                    {#if !instructors && disabled}
                        <option value="" disabled>Select a course first</option>
                    {:else if !instructors && !selectedSemester}
                        <option value="" disabled>Select a term first</option>
                    {:else if !instructors}
                        <option value="" disabled>Loading...</option>
                    {:else if instructors.length === 0}
                        <option value="" disabled
                            >No instructors available</option
                        >
                    {:else}
                        <option value="" disabled>Select instructor...</option>
                        {#each instructors as instructor (instructor.id)}
                            <option value={instructor.id}
                                >{instructor.name}</option
                            >
                        {/each}
                    {/if}
                </select>
                {#if !instructors && selectedSemester}
                    <span
                        class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                    >
                        <span
                            class="block h-4 w-4 animate-spin rounded-full border-2 border-[var(--fg-subtle)] border-t-transparent"
                        ></span>
                    </span>
                {/if}
            </div>
            {#if error}
                <p
                    id="logistics-instructor-error"
                    class="text-xs text-[var(--danger)]"
                    role="alert"
                >
                    {error}
                </p>
            {/if}
        </div>
    {/if}
</fieldset>
