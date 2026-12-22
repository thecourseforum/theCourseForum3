<script lang="ts">
    let {
        items = [],
        speed = "normal",
    }: {
        items: Array<{ href: string; text: string; source: string }>;
        speed?: "slow" | "normal" | "fast";
    } = $props();

    const durationMap = { slow: "60s", normal: "40s", fast: "20s" } as const;
    let duration = $derived(durationMap[speed]);
    let isPaused = $state(false);
</script>

{#if items.length > 0}
    <section
        aria-label="Recent reviews"
        class="relative w-full overflow-hidden py-6"
        role="marquee"
        onmouseenter={() => (isPaused = true)}
        onmouseleave={() => (isPaused = false)}
        onfocusin={() => (isPaused = true)}
        onfocusout={() => (isPaused = false)}
    >
        <!-- Fade edges -->
        <div
            class="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[var(--bg)] to-transparent"
        ></div>
        <div
            class="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[var(--bg)] to-transparent"
        ></div>

        <div
            class="marquee-track flex w-max gap-4 motion-reduce:animate-none"
            style:animation-duration={duration}
            style:animation-play-state={isPaused ? "paused" : "running"}
        >
            <!-- Duplicate items for seamless loop -->
            {#each [0, 1] as set (set)}
                {#each items as item, i (i)}
                    <a
                        href={item.href}
                        class="group flex w-72 shrink-0 flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
                    >
                        <p class="line-clamp-3 text-sm text-[var(--fg)]">
                            "{item.text}"
                        </p>
                        <span
                            class="mt-auto text-xs font-medium text-[var(--fg-muted)]"
                        >
                            {item.source}
                        </span>
                    </a>
                {/each}
            {/each}
        </div>
    </section>
{/if}

<style>
    .marquee-track {
        animation-name: marquee-scroll;
        animation-timing-function: linear;
        animation-iteration-count: infinite;
    }

    @keyframes marquee-scroll {
        from {
            transform: translateX(0);
        }
        to {
            transform: translateX(-50%);
        }
    }
</style>
