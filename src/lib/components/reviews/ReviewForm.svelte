<script lang="ts">
    import { grades, type EditableReview } from "$lib/review";
    import { ME_CONTEXT, type MeContext } from "$lib/types/me";
    import { getContext, untrack } from "svelte";
    import { goto } from "$app/navigation";
    import Button from "$lib/components/ui/Button.svelte";
    import ReviewLogisticsGrid from "./ReviewLogisticsGrid.svelte";
    import ReviewRatingGroup from "./ReviewRatingGroup.svelte";
    import ReviewWorkloadField from "./ReviewWorkloadField.svelte";

    export interface CourseRef {
        id: string;
        mnemonic: string;
        number: string;
        title: string;
    }

    export interface ClubRef {
        id: string;
        name: string;
    }

    export interface SemesterRef {
        id: string;
        label: string;
    }

    export interface InstructorRef {
        id: string;
        name: string;
    }

    let {
        zeroHoursCheckUrl: _zeroHoursCheckUrl,
        edit,
        mode = "course",
        initialCourse = undefined,
        initialClub = undefined,
        initialSemester = undefined,
        initialInstructor = undefined,
        semestersUrl,
        instructorsUrl,
        duplicateCheckUrl,
        submitUrl,
        onSubmit,
    }: {
        edit?: {
            review: EditableReview;
            semesters: SemesterRef[];
            returnUrl: string;
        };
        mode: "course" | "club";
        initialCourse?: CourseRef;
        initialClub?: ClubRef;
        initialSemester?: SemesterRef;
        initialInstructor?: InstructorRef;
        semestersUrl: string;
        instructorsUrl: string;
        duplicateCheckUrl: string;
        zeroHoursCheckUrl: string;
        submitUrl: string;
        onSubmit?: (data: FormData) => void;
    } = $props();

    const me = getContext<MeContext | undefined>(ME_CONTEXT);
    // --- Form state ---
    let selectedCourse = $state(untrack(() => initialCourse));
    let selectedClub = $derived(initialClub);
    let selectedSemester = $derived(initialSemester?.id ?? "");
    let selectedInstructor = $derived(initialInstructor?.id ?? "");

    // Course search state
    let courseQuery = $state("");
    let courseSearchResults = $state<CourseRef[]>([]);
    let courseSearchLoading = $state(false);
    let courseSearchTimeout: ReturnType<typeof setTimeout> | undefined;

    $effect(() => {
        if (initialCourse) {
            selectedCourse = initialCourse;
        }
    });

    let semesters = $derived(
        initialSemester
            ? [{ id: initialSemester.id, label: initialSemester.label }]
            : [],
    );
    let semestersLoading = $state(false);
    let instructors = $derived(
        initialInstructor
            ? [{ id: initialInstructor.id, name: initialInstructor.name }]
            : undefined,
    );
    let instructorError = $state<string>("");

    // Semester cascade fetch: when selectedCourse changes, load semesters
    $effect(() => {
        if (selectedCourse && !initialSemester) {
            fetchSemesters(selectedCourse.id);
        }
    });

    const original = untrack(() => edit?.review);
    let grade = $state(original?.grade ?? "");
    // Ratings state
    let ratings = $state<Record<string, number | undefined>>({
        instructor_rating: original?.instructorRating,
        enjoyability: original?.enjoyability,
        recommendability: original?.recommendability,
        difficulty: original?.difficulty,
    });

    // Workload state
    let workload = $state<Record<string, number>>({
        amount_reading: original?.amountReading ?? 0,
        amount_writing: original?.amountWriting ?? 0,
        amount_group: original?.amountGroup ?? 0,
        amount_homework: original?.amountHomework ?? 0,
    });

    // Review text
    let reviewText = $state(original?.text ?? "");
    let characterCount = $derived(reviewText.trim().length);

    // Submission state
    let isSubmitting = $state(false);
    let duplicateWarning = $state("");
    let showDuplicateModal = $state(false);
    let zeroHoursWarned = $state(false);
    let validationErrors = $state<string[]>([]);

    // --- Progressive unlock ---
    let hasSubject = $derived(
        mode === "course" ? !!selectedCourse : !!selectedClub,
    );

    let logisticsComplete = $derived(
        mode === "course"
            ? !!(selectedSemester && selectedInstructor)
            : !!selectedSemester,
    );

    let ratingsComplete = $derived(
        Object.values(ratings).every((v) => v !== undefined),
    );

    let canSubmit = $derived(
        hasSubject &&
            logisticsComplete &&
            ratingsComplete &&
            reviewText.trim().length >= 200 &&
            !isSubmitting,
    );

    // --- Course search ---
    function handleCourseSearch(query: string) {
        courseQuery = query;
        if (courseSearchTimeout) clearTimeout(courseSearchTimeout);
        if (!query.trim()) {
            courseSearchResults = [];
            return;
        }
        courseSearchLoading = true;
        courseSearchTimeout = setTimeout(async () => {
            try {
                const res = await fetch(
                    `/api/search?q=${encodeURIComponent(query.trim())}&mode=courses`,
                );
                if (res.ok) {
                    const data = await res.json();
                    courseSearchResults = (data.courses || [])
                        .slice(0, 8)
                        .map(
                            (c: {
                                id: number;
                                mnemonic: string;
                                number: number;
                                title: string;
                            }) => ({
                                id: String(c.id),
                                mnemonic: c.mnemonic,
                                number: String(c.number),
                                title: c.title,
                            }),
                        );
                }
            } catch {
                courseSearchResults = [];
            } finally {
                courseSearchLoading = false;
            }
        }, 300);
    }

    function selectCourse(course: CourseRef) {
        selectedCourse = course;
        courseQuery = "";
        courseSearchResults = [];
        // Reset downstream
        selectedSemester = "";
        selectedInstructor = "";
        instructors = undefined;
        semesters = [];
    }

    // --- Semester fetch ---
    async function fetchSemesters(courseId: string) {
        semestersLoading = true;
        semesters = [];
        try {
            const res = await fetch(
                `${semestersUrl}?course=${encodeURIComponent(courseId)}`,
            );
            if (res.ok) {
                const data = await res.json();
                semesters = (data.semesters || []).map(
                    (s: { id: number; label: string }) => ({
                        id: String(s.id),
                        label: s.label,
                    }),
                );
            }
        } catch {
            semesters = [];
        } finally {
            semestersLoading = false;
        }
    }

    // --- Instructor fetch ---
    async function fetchInstructors(courseId: string, semesterId: string) {
        instructors = undefined;
        instructorError = "";
        try {
            const res = await fetch(
                `${instructorsUrl}?course=${encodeURIComponent(courseId)}&semester=${encodeURIComponent(semesterId)}`,
            );
            if (res.ok) {
                const data = await res.json();
                instructors = (data.instructors || []).map(
                    (i: {
                        id: number;
                        fullName?: string;
                        full_name?: string;
                        last_name?: string;
                        first_name?: string;
                    }) => ({
                        id: String(i.id),
                        name:
                            i.last_name && i.first_name
                                ? `${i.last_name}, ${i.first_name}`
                                : i.fullName || i.full_name || "",
                    }),
                );
            } else {
                instructors = [];
                instructorError =
                    "Could not load instructors. Try another term.";
            }
        } catch {
            instructors = [];
            instructorError = "Could not load instructors. Try another term.";
        }
    }

    // --- Handlers ---
    function handleSemesterChange(id: string) {
        selectedSemester = id;
        selectedInstructor = "";
        instructors = undefined;
        instructorError = "";
        if (id && selectedCourse) {
            fetchInstructors(selectedCourse.id, id);
        }
    }

    function handleInstructorChange(id: string) {
        selectedInstructor = id;
    }

    function handleRatingChange(name: string, value: number) {
        ratings[name] = value;
    }

    function handleWorkloadChange(name: string, value: number) {
        workload[name] = value;
    }

    async function handleSubmit(e: SubmitEvent) {
        e.preventDefault();
        validationErrors = [];

        if (!canSubmit) {
            if (!hasSubject) validationErrors.push("Please select a course.");
            if (!logisticsComplete)
                validationErrors.push(
                    "Please complete semester and instructor selection.",
                );
            if (!ratingsComplete)
                validationErrors.push("Please fill in all ratings.");
            if (reviewText.trim().length < 200)
                validationErrors.push(
                    "Review text must be at least 200 characters.",
                );
            return;
        }

        isSubmitting = true;

        try {
            if (!edit) {
                const dupRes = await fetch(duplicateCheckUrl, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        courseId: Number(selectedCourse!.id),
                        instructorId: Number(selectedInstructor),
                        semesterId: Number(selectedSemester),
                    }),
                });

                if (!dupRes.ok) {
                    const dupData = await dupRes.json().catch(() => null);
                    validationErrors.push(
                        dupData?.error ||
                            "Could not validate your review. Please check the form.",
                    );
                    isSubmitting = false;
                    return;
                }

                const dupData = await dupRes.json();
                if (dupData.duplicate) {
                    duplicateWarning =
                        "You have already reviewed this course/instructor for this semester.";
                    showDuplicateModal = true;
                    isSubmitting = false;
                    return;
                }
            }
            // Step 2: Zero hours check
            const hoursSum =
                (workload.amount_reading || 0) +
                (workload.amount_writing || 0) +
                (workload.amount_group || 0) +
                (workload.amount_homework || 0);

            if (hoursSum === 0 && !zeroHoursWarned) {
                const confirmZero = confirm(
                    "You entered 0 total hours per week. Is this correct?",
                );
                if (!confirmZero) {
                    isSubmitting = false;
                    return;
                }
                zeroHoursWarned = true;
            }

            // Step 3: Submit
            const answers = {
                grade: grade || null,
                text: reviewText.trim(),
                instructorRating: ratings.instructor_rating!,
                difficulty: ratings.difficulty!,
                recommendability: ratings.recommendability!,
                enjoyability: ratings.enjoyability!,

                amountReading: workload.amount_reading || 0,
                amountWriting: workload.amount_writing || 0,
                amountGroup: workload.amount_group || 0,
                amountHomework: workload.amount_homework || 0,
                semesterId: Number(selectedSemester),
            };
            const submitBody = edit
                ? answers
                : {
                      ...answers,
                      hoursPerWeek: hoursSum,
                      courseId: Number(selectedCourse!.id),
                      instructorId: Number(selectedInstructor),
                  };

            if (onSubmit) {
                const formData = new FormData();
                for (const [key, val] of Object.entries(submitBody)) {
                    formData.set(key, String(val ?? ""));
                }
                onSubmit(formData);
                return;
            }

            const submitRes = await fetch(submitUrl, {
                method: edit ? "PATCH" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(submitBody),
            });

            if (!submitRes.ok) {
                const errData = await submitRes.json().catch(() => null);
                validationErrors.push(
                    errData?.error ||
                        errData?.message ||
                        "Failed to submit review. Please try again.",
                );
                isSubmitting = false;
                return;
            }

            if (edit) {
                await goto(edit.returnUrl, { invalidateAll: true });
                return;
            }
            const created = await submitRes.json();
            me?.setOwned(String(created.id), true);
            goto(
                `/${selectedCourse!.mnemonic}/${selectedCourse!.number}/${selectedInstructor}`,
            );
        } catch {
            validationErrors.push("An error occurred. Please try again.");
            isSubmitting = false;
        }
    }

    function closeDuplicateModal() {
        showDuplicateModal = false;
        duplicateWarning = "";
    }
</script>

<form
    class="flex flex-col gap-8 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6"
    aria-label="Write a review"
    onsubmit={handleSubmit}
    action={submitUrl}
    method="POST"
>
    <!-- Course picker / subject display -->
    <section class="flex flex-col gap-2">
        <h2 class="text-lg font-semibold text-[var(--fg)]">
            {#if mode === "course"}
                {#if selectedCourse}
                    <span class="text-base">
                        {selectedCourse.mnemonic}
                        {selectedCourse.number} — {selectedCourse.title}
                    </span>
                {:else}
                    Course
                {/if}
            {:else if selectedClub}
                {selectedClub.name}
            {:else}
                Club
            {/if}
        </h2>

        {#if mode === "course" && !edit}
            <p class="text-sm text-[var(--fg-muted)]">
                {#if selectedCourse}
                    Need a different class? Search again below.
                {:else}
                    Search and select the course you took.
                {/if}
            </p>
            <div class="relative">
                <input
                    type="text"
                    placeholder="Mnemonic, number, or title..."
                    value={courseQuery}
                    oninput={(e) =>
                        handleCourseSearch(
                            (e.target as HTMLInputElement).value,
                        )}
                    class="h-10 w-full rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus-visible:border-[var(--ring)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[var(--ring)]/15"
                    aria-label="Search for a course"
                    autocomplete="off"
                />
                {#if courseSearchLoading}
                    <span
                        class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                    >
                        <span
                            class="block h-4 w-4 animate-spin rounded-full border-2 border-[var(--fg-subtle)] border-t-transparent"
                        ></span>
                    </span>
                {/if}
                {#if courseSearchResults.length > 0}
                    <ul
                        class="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded border border-[var(--border)] bg-[var(--bg-elevated)] shadow-lg"
                        role="listbox"
                    >
                        {#each courseSearchResults as course (course.id)}
                            <li role="option" aria-selected="false">
                                <button
                                    type="button"
                                    class="w-full cursor-pointer px-3 py-2 text-left text-sm hover:bg-[var(--bg-hover)]"
                                    onclick={() => selectCourse(course)}
                                >
                                    <span class="font-medium text-[var(--fg)]"
                                        >{course.mnemonic}
                                        {course.number}</span
                                    >
                                    <span class="text-[var(--fg-muted)]">
                                        — {course.title}</span
                                    >
                                </button>
                            </li>
                        {/each}
                    </ul>
                {/if}
            </div>
        {/if}
    </section>

    <!-- Logistics (semester + instructor cascade) -->
    <section class="flex flex-col gap-3">
        <h3
            class="text-sm font-semibold uppercase tracking-wide text-[var(--fg-muted)]"
        >
            Logistics
        </h3>
        {#if edit}
            <p>{initialInstructor?.name}</p>
            <label class="grid gap-2 text-sm"
                >Semester<select
                    class="rounded border border-[var(--border)] bg-[var(--bg-elevated)] p-2"
                    bind:value={selectedSemester}
                    >{#each edit.semesters as term (term.id)}<option
                            value={term.id}>{term.label}</option
                        >{/each}</select
                ></label
            >
        {:else}
            <ReviewLogisticsGrid
                {mode}
                {semesters}
                {instructors}
                {selectedSemester}
                {selectedInstructor}
                disabled={!hasSubject}
                loading={semestersLoading}
                onSemesterChange={handleSemesterChange}
                onInstructorChange={handleInstructorChange}
                error={instructorError}
            />
        {/if}
        {#if mode === "course"}
            <label class="grid gap-2 text-sm"
                >Grade (optional, visible publicly)<select
                    class="rounded border border-[var(--border)] bg-[var(--bg-elevated)] p-2"
                    bind:value={grade}
                    ><option value="">Prefer not to share</option
                    >{#each grades as g (g)}<option value={g}>{g}</option
                        >{/each}</select
                ></label
            >
        {/if}
    </section>

    <!-- Review text (above Ratings per tcf2 order) -->
    <fieldset class="min-w-0 flex flex-col gap-8" disabled={!logisticsComplete}>
        <section
            class="flex flex-col gap-2 transition-opacity duration-200 {logisticsComplete
                ? 'opacity-100'
                : 'pointer-events-none opacity-40'}"
        >
            <label
                for="review-text"
                class="text-sm font-semibold uppercase tracking-wide text-[var(--fg-muted)]"
            >
                Your Review
            </label>
            <textarea
                id="review-text"
                bind:value={reviewText}
                placeholder="What was the course like? How was the workload? Any tips for future students? (Minimum 200 characters)"
                disabled={!logisticsComplete}
                required
                minlength={200}
                maxlength={5000}
                rows={6}
                aria-describedby="review-character-count"
                class="min-h-24 w-full min-w-0 resize-y wrap-anywhere rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus-visible:border-[var(--ring)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[var(--ring)]/15 disabled:cursor-not-allowed disabled:opacity-50"
            ></textarea>
            <span
                id="review-character-count"
                class="text-xs text-[var(--fg-muted)]"
            >
                {characterCount} characters ·
                {#if characterCount < 200}
                    <span class="text-[var(--danger)]"
                        >{200 - characterCount} more needed</span
                    >
                {:else}
                    <span class="text-[var(--success)]">Minimum met</span>
                {/if}
            </span>
        </section>

        <!-- Ratings -->
        <section
            class="flex flex-col gap-4 transition-opacity duration-200 {logisticsComplete
                ? 'opacity-100'
                : 'pointer-events-none opacity-40'}"
        >
            <h3
                class="text-sm font-semibold uppercase tracking-wide text-[var(--fg-muted)]"
            >
                Ratings
            </h3>
            <div class="flex flex-col gap-3">
                <ReviewRatingGroup
                    name="instructor_rating"
                    label="Instructor Rating"
                    value={ratings.instructor_rating}
                    disabled={!logisticsComplete}
                    onChange={handleRatingChange}
                />
                <ReviewRatingGroup
                    name="enjoyability"
                    label="Enjoyability"
                    value={ratings.enjoyability}
                    disabled={!logisticsComplete}
                    onChange={handleRatingChange}
                />
                <ReviewRatingGroup
                    name="recommendability"
                    label="Recommendability"
                    value={ratings.recommendability}
                    disabled={!logisticsComplete}
                    onChange={handleRatingChange}
                />
                <ReviewRatingGroup
                    name="difficulty"
                    label="Difficulty"
                    value={ratings.difficulty}
                    disabled={!logisticsComplete}
                    onChange={handleRatingChange}
                />
            </div>
        </section>

        <!-- Workload -->
        <section
            class="flex flex-col gap-4 transition-opacity duration-200 {logisticsComplete
                ? 'opacity-100'
                : 'pointer-events-none opacity-40'}"
        >
            <h3
                class="text-sm font-semibold uppercase tracking-wide text-[var(--fg-muted)]"
            >
                Weekly Hours
            </h3>
            <div class="grid gap-4 sm:grid-cols-2">
                <ReviewWorkloadField
                    name="amount_reading"
                    label="Reading"
                    value={workload.amount_reading}
                    max={20}
                    step={1}
                    onChange={handleWorkloadChange}
                />
                <ReviewWorkloadField
                    name="amount_writing"
                    label="Writing"
                    value={workload.amount_writing}
                    max={20}
                    step={1}
                    onChange={handleWorkloadChange}
                />
                <ReviewWorkloadField
                    name="amount_group"
                    label="Group Work"
                    value={workload.amount_group}
                    max={20}
                    step={1}
                    onChange={handleWorkloadChange}
                />
                <ReviewWorkloadField
                    name="amount_homework"
                    label="Homework"
                    value={workload.amount_homework}
                    max={20}
                    step={1}
                    onChange={handleWorkloadChange}
                />
            </div>
        </section>

        <!-- Duplicate warning modal -->
        {#if showDuplicateModal}
            <div
                class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
                role="dialog"
                aria-modal="true"
                aria-label="Duplicate review warning"
            >
                <div
                    class="mx-4 w-full max-w-md rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-6 shadow-xl"
                >
                    <h2 class="text-lg font-semibold text-[var(--fg)]">
                        Duplicate Review
                    </h2>
                    <p class="mt-2 text-sm text-[var(--fg-muted)]">
                        {duplicateWarning}
                    </p>
                    <div class="mt-4 flex justify-end">
                        <Button
                            type="button"
                            variant="primary"
                            size="md"
                            onclick={closeDuplicateModal}
                        >
                            Okay
                        </Button>
                    </div>
                </div>
            </div>
        {/if}

        <!-- Validation errors -->
        {#if validationErrors.length > 0}
            <div
                class="flex flex-col gap-1 rounded border border-[var(--danger)] bg-red-50 p-4 text-sm text-[var(--danger)] dark:bg-red-950/20"
                role="alert"
            >
                {#each validationErrors as err, i (i)}
                    <p>{err}</p>
                {/each}
            </div>
        {/if}

        <!-- Submit -->
        <div class="flex justify-end items-center gap-5">
            {#if edit}<a href={edit.returnUrl} class="hover:underline">Cancel</a
                >{/if}
            <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={!canSubmit}
                loading={isSubmitting}
            >
                {edit ? "Save Changes" : "Submit Review"}
            </Button>
        </div>
    </fieldset>
</form>
