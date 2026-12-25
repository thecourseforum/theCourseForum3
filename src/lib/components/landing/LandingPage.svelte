<script lang="ts">
    import PageContainer from "$lib/components/layout/PageContainer.svelte";
    import SearchBar from "$lib/components/ui/SearchBar.svelte";
    import FeatureCard from "$lib/components/landing/FeatureCard.svelte";
    import LandingReviewMarquee from "$lib/components/landing/LandingReviewMarquee.svelte";

    let {
        modeNoun = "course",
        spotlightReviews = [],
    }: {
        modeNoun?: "course" | "club";
        spotlightReviews?: Array<{
            href: string;
            text: string;
            source: string;
        }>;
    } = $props();

    let searchPlaceholder = $derived(
        modeNoun === "club"
            ? "Search for a club..."
            : "Search for a course or professor...",
    );
    let searchMode = $derived<"courses" | "clubs">(
        modeNoun === "club" ? "clubs" : "courses",
    );
</script>

<PageContainer
    as="main"
    class="flex flex-col items-center gap-12 py-12 sm:py-16"
>
    <!-- Hero Section -->
    <section
        class="flex w-full max-w-3xl flex-col items-center gap-6 text-center"
    >
        <div class="flex items-center justify-center gap-6 max-[480px]:gap-2">
            <img
                src="/logo.svg"
                alt="theCourseForum logo"
                class="h-20 w-20 shrink-0 max-[480px]:size-[clamp(56px,14vw,80px)] md:h-44 md:w-44"
                width="180"
                height="180"
            />
            <div class="text-left">
                <h1
                    class="text-4xl font-semibold tracking-tight text-[var(--fg)] max-[480px]:text-3xl sm:text-5xl"
                >
                    theCourseForum
                </h1>
                <p
                    class="text-lg leading-relaxed text-[var(--fg-muted)] max-[480px]:text-sm md:text-xl"
                >
                    connecting you to the {modeNoun}s you love.
                </p>
            </div>
        </div>
        <SearchBar
            variant="hero"
            placeholder={searchPlaceholder}
            action="/search"
            mode={searchMode}
        />
    </section>

    <!-- Feature Cards Grid -->
    <section
        class="grid w-full max-w-[80rem] gap-4 sm:grid-cols-2"
        aria-label="Features"
    >
        {#if modeNoun === "club"}
            <FeatureCard
                href="/browse?mode=clubs"
                icon="search"
                title="Browse"
                description="See what other UVA students say about clubs."
            />
            <FeatureCard
                href="/reviews/new?mode=clubs"
                icon="edit"
                title="Write a Review"
                description="Help our community by telling others about your class experience."
            />
        {:else}
            <FeatureCard
                href="/browse?mode=courses"
                icon="search"
                title="Browse"
                description="See what other UVA students say about classes, and professors."
            />
            <FeatureCard
                href="/reviews/new?mode=courses"
                icon="edit"
                title="Write a Review"
                description="Help our community by telling others about your class experience."
            />
        {/if}
    </section>

    <!-- Spotlight Reviews Marquee -->
    {#if spotlightReviews.length > 0}
        <section class="w-full max-w-[80rem]" aria-label="Recent reviews">
            <LandingReviewMarquee items={spotlightReviews} speed="slow" />
        </section>
    {/if}
</PageContainer>
