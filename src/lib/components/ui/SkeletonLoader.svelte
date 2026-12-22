<script lang="ts">
    let {
        variant = "text",
        width,
        height,
        count = 1,
        class: className = "",
    }: {
        variant?: "text" | "title" | "avatar" | "card";
        width?: string;
        height?: string;
        count?: number;
        class?: string;
    } = $props();

    const variantClasses = $derived.by(() => {
        switch (variant) {
            case "text":
                return "h-4 rounded-md";
            case "title":
                return "h-7 rounded-md";
            case "avatar":
                return "h-10 w-10 rounded-full";
            case "card":
                return "h-32 rounded-xl";
            default:
                return "h-4 rounded-md";
        }
    });

    const defaultWidth = $derived(variant === "avatar" ? undefined : "100%");
</script>

{#each { length: count } as _, i (i)}
    <div
        class="skeleton-shimmer bg-[var(--bg-muted)] {variantClasses} {className}"
        style:width={width ?? defaultWidth}
        style:height={height ?? undefined}
        role="status"
        aria-label="Loading"
        aria-hidden={i > 0 ? true : undefined}
    ></div>
{/each}

<style>
    @keyframes shimmer {
        0% {
            background-position: -200% 0;
        }
        100% {
            background-position: 200% 0;
        }
    }

    .skeleton-shimmer {
        background-image: linear-gradient(
            90deg,
            var(--bg-muted) 25%,
            var(--bg-hover) 50%,
            var(--bg-muted) 75%
        );
        background-size: 200% 100%;
        animation: shimmer 1.5s ease-in-out infinite;
    }

    @media (prefers-reduced-motion: reduce) {
        .skeleton-shimmer {
            animation: none;
        }
    }
</style>
