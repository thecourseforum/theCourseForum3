<script lang="ts">
    let {
        semCode: _semCode,
        number,
        type,
        units = null,
        times = null,
        enrollmentTaken,
        enrollmentLimit,
        waitlistTaken,
        waitlistLimit,
        href,
    }: {
        number: string;
        type: string;
        units: number | null;
        times: string | null;
        enrollmentTaken: number;
        enrollmentLimit: number;
        waitlistTaken: number;
        waitlistLimit: number;
        semCode: string;
        href: string;
    } = $props();

    const enrollmentPct = $derived(
        enrollmentLimit > 0
            ? Math.min((enrollmentTaken / enrollmentLimit) * 100, 100)
            : 0,
    );

    const waitlistPct = $derived(
        waitlistLimit > 0
            ? Math.min((waitlistTaken / waitlistLimit) * 100, 100)
            : 0,
    );

    const isFull = $derived(enrollmentTaken >= enrollmentLimit);

    const unitsLabel = $derived(
        units !== null ? `${units} Unit${units !== 1 ? "s" : ""}` : null,
    );
</script>

<!-- Section card matching tcf2 .section-card structure:
     bg-[var(--bg)] (sits inside elevated panel), border, rounded-xl, p-4, mb-3 spacing -->
<a
    {href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Section {number} — {type}{times
        ? `, ${times}`
        : ''} — opens in SIS"
    class="flex flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 mb-3 last:mb-0 text-inherit no-underline transition-[border-color] duration-150 hover:border-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
>
    <!-- Header: section number + type/units (tcf2 section-card__header) -->
    <div class="flex items-center justify-between">
        <span class="font-semibold text-[var(--fg)]">Section {number}</span>
        <span class="text-sm text-[var(--fg-muted)]">
            {type}{#if unitsLabel}&nbsp;({unitsLabel}){/if}
        </span>
    </div>

    <!-- Meta: times + enrollment stats (tcf2 section-card__meta) -->
    <div class="flex flex-wrap items-center justify-between gap-4">
        {#if times}
            <div class="text-sm text-[var(--fg-muted)]">{times}</div>
        {/if}

        <div class="flex flex-wrap gap-4">
            <!-- Enrollment (tcf2 enrollment-stat with SVG progress bar) -->
            <div class="flex items-center gap-2 text-sm">
                <span>Enrolled:</span>
                <div class="leading-none">
                    <svg
                        class="block rounded-full"
                        viewBox="0 0 100 6"
                        width="60"
                        height="6"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                    >
                        <rect
                            width="100"
                            height="6"
                            rx="3"
                            fill="var(--bg-muted)"
                        ></rect>
                        <rect
                            width={enrollmentPct}
                            height="6"
                            rx="3"
                            fill={isFull ? "var(--danger)" : "var(--success)"}
                        ></rect>
                    </svg>
                </div>
                <span>{enrollmentTaken}/{enrollmentLimit}</span>
            </div>

            <!-- Waitlist (only when waitlistLimit > 0) -->
            {#if waitlistLimit > 0}
                <div class="flex items-center gap-2 text-sm">
                    <span>Waitlist:</span>
                    <div class="leading-none">
                        <svg
                            class="block rounded-full"
                            viewBox="0 0 100 6"
                            width="60"
                            height="6"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                        >
                            <rect
                                width="100"
                                height="6"
                                rx="3"
                                fill="var(--bg-muted)"
                            ></rect>
                            <rect
                                width={waitlistPct}
                                height="6"
                                rx="3"
                                fill="var(--warning)"
                            ></rect>
                        </svg>
                    </div>
                    <span>{waitlistTaken}/{waitlistLimit}</span>
                </div>
            {/if}
        </div>
    </div>
</a>
