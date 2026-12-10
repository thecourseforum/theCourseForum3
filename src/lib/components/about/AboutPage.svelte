<script lang="ts">
    import AboutTabs from "$lib/components/about/AboutTabs.svelte";
    import MemberCard from "$lib/components/about/MemberCard.svelte";

    export interface MemberInfo {
        name: string;
        initials: string;
        imgSrc?: string;
        role?: string;
        classYear?: string;
        githubUsername?: string;
    }

    let {
        executiveTeam = [],
        engineeringTeam = [],
        designTeam = [],
        marketingTeam = [],
        founders = [],
        contributors = [],
    }: {
        executiveTeam: MemberInfo[];
        engineeringTeam: MemberInfo[];
        designTeam: MemberInfo[];
        marketingTeam: MemberInfo[];
        founders: MemberInfo[];
        contributors: Array<{ group_name: string; members: MemberInfo[] }>;
    } = $props();

    let activeTab = $state<"history" | "team" | "contributors" | "sponsors">(
        "team",
    );

    function handleTabChange(tab: string) {
        activeTab = tab as typeof activeTab;
    }

    const teamSections = $derived([
        { title: "Executive Team", members: executiveTeam },
        { title: "Engineering Team", members: engineeringTeam },
        { title: "Design Team", members: designTeam },
        { title: "Marketing Team", members: marketingTeam },
    ]);
</script>

<div class="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
    <!-- Hero -->
    <header class="mb-8 text-center">
        <img
            src="/logo.svg"
            alt="theCourseForum logo"
            class="mx-auto mb-4 h-[120px] w-[120px]"
            width="120"
            height="120"
        />
        <h1 class="text-3xl font-bold text-[var(--fg)] sm:text-4xl">
            theCourseForum
        </h1>
        <p class="mt-2 text-base text-[var(--fg-muted)]">
            Connecting you to the courses you love.
        </p>
    </header>

    <!-- Description -->
    <div class="mx-auto mb-8 max-w-3xl text-center">
        <p class="text-sm leading-relaxed text-[var(--fg-muted)]">
            <strong class="text-[var(--fg)]">theCourseForum</strong> is a place
            for University of Virginia students to share their academic
            experiences. These are captured in the form of course reviews, which
            provide insight, advice, and caution to students before course
            enrollment. We believe that reading
            <em>student</em> reflections is the best way to understand a class and
            its professor without actually experiencing it.
        </p>
        <p class="mt-4 text-sm text-[var(--fg-muted)] italic">
            Of the students, by the students, for the students...
        </p>
    </div>

    <!-- Tabs -->
    <div class="mb-8">
        <AboutTabs {activeTab} onTabChange={handleTabChange} />
    </div>

    <!-- Tab Panels -->
    <div>
        <!-- History Panel -->
        <div
            id="panel-history"
            role="tabpanel"
            aria-labelledby="tab-history"
            hidden={activeTab !== "history"}
        >
            <div class="grid gap-6 sm:grid-cols-2">
                <article
                    class="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)]"
                >
                    <div
                        class="flex h-40 items-center justify-center bg-gradient-to-br from-blue-500/20 to-blue-700/20"
                    >
                        <span
                            class="text-4xl font-bold text-[var(--fg-subtle)]"
                            aria-hidden="true">2005</span
                        >
                    </div>
                    <div class="p-5">
                        <h3 class="text-lg font-semibold text-[var(--fg)]">
                            Founding
                        </h3>
                        <p class="mt-2 text-sm text-[var(--fg-muted)]">
                            In Fall 2005, Jeff Bordogna and Alan Webb started
                            theCourseForum to let UVA students share classroom
                            experiences.
                        </p>
                    </div>
                </article>
                <article
                    class="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)]"
                >
                    <div
                        class="flex h-40 items-center justify-center bg-gradient-to-br from-green-500/20 to-green-700/20"
                    >
                        <span
                            class="text-4xl font-bold text-[var(--fg-subtle)]"
                            aria-hidden="true">2013</span
                        >
                    </div>
                    <div class="p-5">
                        <h3 class="text-lg font-semibold text-[var(--fg)]">
                            Revival
                        </h3>
                        <p class="mt-2 text-sm text-[var(--fg-muted)]">
                            In 2012-2013, a student engineering team redesigned
                            the platform and modernized the overall
                            architecture.
                        </p>
                    </div>
                </article>
                <article
                    class="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)]"
                >
                    <div
                        class="flex h-40 items-center justify-center bg-gradient-to-br from-purple-500/20 to-purple-700/20"
                    >
                        <span
                            class="text-4xl font-bold text-[var(--fg-subtle)]"
                            aria-hidden="true">2017</span
                        >
                    </div>
                    <div class="p-5">
                        <h3 class="text-lg font-semibold text-[var(--fg)]">
                            CIO Era
                        </h3>
                        <p class="mt-2 text-sm text-[var(--fg-muted)]">
                            In 2017, organizational growth and student impact
                            led to theCourseForum becoming an official UVA CIO.
                        </p>
                    </div>
                </article>
                <article
                    class="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)]"
                >
                    <div
                        class="flex h-40 items-center justify-center bg-gradient-to-br from-orange-500/20 to-orange-700/20"
                    >
                        <span
                            class="text-4xl font-bold text-[var(--fg-subtle)]"
                            aria-hidden="true">2020</span
                        >
                    </div>
                    <div class="p-5">
                        <h3 class="text-lg font-semibold text-[var(--fg)]">
                            Django Rebuild
                        </h3>
                        <p class="mt-2 text-sm text-[var(--fg-muted)]">
                            In Spring 2020, the site was rebuilt from scratch in
                            Django to create a more stable and extensible
                            platform.
                        </p>
                    </div>
                </article>
            </div>
        </div>

        <!-- Team Panel -->
        <div
            id="panel-team"
            role="tabpanel"
            aria-labelledby="tab-team"
            hidden={activeTab !== "team"}
        >
            <div class="space-y-8">
                {#each teamSections as section (section.title)}
                    {#if section.members.length > 0}
                        <div>
                            <h2
                                class="mb-4 text-xl font-semibold text-[var(--fg)]"
                            >
                                {section.title}
                            </h2>
                            <div
                                class="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4"
                            >
                                {#each section.members as member (member.name)}
                                    <MemberCard {...member} />
                                {/each}
                            </div>
                        </div>
                    {/if}
                {/each}
            </div>
        </div>

        <!-- Contributors Panel -->
        <div
            id="panel-contributors"
            role="tabpanel"
            aria-labelledby="tab-contributors"
            hidden={activeTab !== "contributors"}
        >
            <div class="space-y-8">
                <!-- Founders section first -->
                {#if founders.length > 0}
                    <div>
                        <h2 class="mb-4 text-xl font-semibold text-[var(--fg)]">
                            Founders
                        </h2>
                        <div
                            class="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4"
                        >
                            {#each founders as member (member.name)}
                                <MemberCard {...member} />
                            {/each}
                        </div>
                    </div>
                {/if}

                {#if contributors.length > 0}
                    {#each contributors as group (group.group_name)}
                        <div>
                            <h2
                                class="mb-4 text-xl font-semibold text-[var(--fg)]"
                            >
                                {group.group_name}
                            </h2>
                            <div
                                class="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4"
                            >
                                {#each group.members as member (member.name)}
                                    <MemberCard {...member} />
                                {/each}
                            </div>
                        </div>
                    {/each}
                {:else}
                    <p class="text-sm text-[var(--fg-muted)]">
                        No contributors available.
                    </p>
                {/if}
            </div>
        </div>

        <!-- Sponsors Panel -->
        <div
            id="panel-sponsors"
            role="tabpanel"
            aria-labelledby="tab-sponsors"
            hidden={activeTab !== "sponsors"}
        >
            <div
                class="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 sm:p-8"
            >
                <h3 class="mb-2 text-lg font-semibold text-[var(--fg)]">
                    Our Sponsors
                </h3>
                <p class="mb-6 text-sm text-[var(--fg-muted)]">
                    Our sponsors help us keep theCourseForum running as a free
                    resource for UVA students.
                </p>
                <div class="grid grid-cols-2 gap-6 sm:grid-cols-3">
                    <article
                        class="flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg)] p-6"
                    >
                        <span
                            class="text-center text-sm font-medium text-[var(--fg-muted)]"
                        >
                            UVA Parents Fund
                        </span>
                    </article>
                    <article
                        class="flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg)] p-6"
                    >
                        <span
                            class="text-center text-sm font-medium text-[var(--fg-muted)]"
                        >
                            UVA Student Council
                        </span>
                    </article>
                </div>
            </div>
        </div>
    </div>
</div>
