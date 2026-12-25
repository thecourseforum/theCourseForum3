<script lang="ts">
    import { untrack } from "svelte";
    import ChevronDown from "@lucide/svelte/icons/chevron-down";
    import GraduationCap from "@lucide/svelte/icons/graduation-cap";
    import DepartmentCard from "./DepartmentCard.svelte";

    let {
        id,
        name,
        departmentCount,
        departments,
        defaultOpen = false,
    }: {
        id: number;
        name: string;
        departmentCount: number;
        departments: Array<{ name: string; href: string; code?: string }>;
        defaultOpen?: boolean;
    } = $props();

    let open = $state(untrack(() => defaultOpen));

    function toggle() {
        open = !open;
    }
</script>

<section aria-labelledby="school-{id}-heading">
    <button
        id="school-{id}-heading"
        type="button"
        aria-expanded={open}
        aria-controls="school-{id}-content"
        onclick={toggle}
        class="group flex w-full cursor-pointer items-center gap-3 border border-[var(--border)] bg-[var(--bg-elevated)] px-5 py-3 text-left transition-[border-color] duration-150 hover:border-[var(--fg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2
            {open ? 'rounded-t-xl border-b-transparent' : 'rounded-xl'}"
    >
        <span
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-blue-100)] text-[var(--primary)] dark:bg-[var(--bg-muted)]"
        >
            <GraduationCap class="h-5 w-5" aria-hidden="true" />
        </span>
        <div class="flex-1">
            <h3 class="text-base font-semibold text-[var(--fg)]">{name}</h3>
            <p class="mt-0.5 text-xs text-[var(--fg-muted)]">
                {departmentCount} department{departmentCount === 1 ? "" : "s"}
            </p>
        </div>
        <ChevronDown
            class="h-5 w-5 shrink-0 text-[var(--fg-muted)] transition-transform duration-200 motion-reduce:transition-none {open
                ? 'rotate-180'
                : ''}"
            aria-hidden="true"
        />
    </button>

    {#if open}
        <div
            id="school-{id}-content"
            role="region"
            aria-labelledby="school-{id}-heading"
            class="grid grid-cols-1 gap-2 rounded-b-xl border border-t-0 border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
            {#each departments as dept (dept.href)}
                <DepartmentCard
                    name={dept.name}
                    href={dept.href}
                    code={dept.code}
                />
            {/each}
        </div>
    {/if}
</section>
