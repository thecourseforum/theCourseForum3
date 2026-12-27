<script lang="ts">
    let {
        items = [],
        speed = "normal",
    }: {
        items: Array<{ href: string; text: string; source: string }>;
        speed?: "slow" | "normal" | "fast";
    } = $props();

    const durationMap = { slow: "72s", normal: "40s", fast: "20s" } as const;
    let duration = $derived(durationMap[speed]);
    let isPaused = $state(false);
</script>

{#if items.length > 0}
    <section
        aria-label="Recent reviews"
        class="marquee-viewport w-full overflow-hidden py-6 motion-reduce:overflow-visible"
        role="marquee"
        onfocusin={(event) =>
            (isPaused = (event.target as Element).matches(":focus-visible"))}
        onfocusout={() => (isPaused = false)}
    >
        <div
            class="marquee-track flex w-max gap-5"
            style:animation-duration={duration}
            style:animation-play-state={isPaused ? "paused" : "running"}
        >
            <!-- Duplicate items for seamless loop -->
            {#each [0, 1] as set (set)}
                {#each items as item, i (i)}
                    <a
                        href={item.href}
                        class={[
                            "w-[min(22rem,92vw)] shrink-0 rounded-xl border border-border bg-bg-elevated p-6 shadow-sm transition-[border-color,box-shadow] duration-200 hover:border-fg-subtle hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:max-w-full",
                            set === 1 && "motion-reduce:hidden",
                        ]}
                    >
                        <p
                            class="mb-3 line-clamp-5 text-base leading-relaxed text-fg-muted"
                        >
                            “{item.text}”
                        </p>
                        <p class="text-sm text-fg-subtle">
                            {item.source}
                        </p>
                    </a>
                {/each}
            {/each}
        </div>
    </section>
{/if}

<style>
    .marquee-viewport {
        mask-image: linear-gradient(
            to right,
            transparent,
            black 6%,
            black 94%,
            transparent
        );
    }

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
            transform: translateX(calc(-50% - 0.625rem));
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .marquee-viewport {
            mask-image: none;
        }

        .marquee-track {
            animation-name: none;
            flex-wrap: wrap;
            justify-content: center;
            width: 100%;
            max-width: 56rem;
            margin-inline: auto;
        }
    }
</style>
