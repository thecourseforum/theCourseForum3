<script lang="ts">
    import PageContainer from "$lib/components/layout/PageContainer.svelte";

    let { mode: _mode }: { mode?: "courses" | "clubs" } = $props();

    const currentYear = new Date().getFullYear();

    const navColumns = [
        {
            title: "Product",
            links: [
                { label: "Browse Courses", href: "/browse" },
                { label: "Write a Review", href: "/reviews/new" },
            ],
        },
        {
            title: "Company",
            links: [
                { label: "About Us", href: "/about" },
                {
                    label: "Contact",
                    href: "mailto:support@thecourseforum.com",
                },
            ],
        },
        {
            title: "Legal",
            links: [
                { label: "Terms of Service", href: "/terms" },
                { label: "Privacy Policy", href: "/privacy" },
            ],
        },
    ];

    const socialLinks = [
        {
            name: "Discord",
            href: "https://discord.gg/tAjzH7eyvW",
            ariaLabel: "Discord",
            path: "M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z",
        },
        {
            name: "Instagram",
            href: "https://www.instagram.com/thecourseforum_uva/",
            ariaLabel: "Instagram",
            path: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z",
        },
        {
            name: "Twitter",
            href: "https://twitter.com/thecourseforum",
            ariaLabel: "Twitter",
            path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
        },
        {
            name: "Facebook",
            href: "https://www.facebook.com/thecourseforum",
            ariaLabel: "Facebook",
            path: "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z",
        },
    ];
</script>

<footer class="bg-stone-900 dark:bg-stone-950 text-stone-200 py-12 sm:py-16">
    <PageContainer class="">
        <div class="grid gap-8 md:grid-cols-[2fr_1fr_1fr_1fr]">
            <!-- Brand column -->
            <div class="space-y-4">
                <a href="/" class="flex items-center gap-2">
                    <img
                        src="/logo.svg"
                        alt="theCourseForum"
                        class="h-10 w-10"
                        width="40"
                        height="40"
                    />
                    <span class="text-lg font-semibold text-white">
                        theCourseForum
                    </span>
                </a>
                <p class="text-sm text-stone-400 max-w-xs">
                    Connecting you to the courses you love since 2005. A
                    student-run nonprofit CIO at the University of Virginia.
                </p>
                <div class="flex gap-3 pt-2">
                    {#each socialLinks as social (social.name)}
                        <a
                            href={social.href}
                            aria-label={social.ariaLabel}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="flex h-9 w-9 items-center justify-center rounded bg-stone-800 text-stone-400 transition-colors hover:text-white hover:bg-stone-700"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                class="h-4 w-4"
                                aria-hidden="true"
                            >
                                <path d={social.path} />
                            </svg>
                        </a>
                    {/each}
                </div>
            </div>

            <!-- Nav columns -->
            {#each navColumns as column (column.title)}
                <nav aria-label={column.title}>
                    <h3
                        class="text-sm font-semibold uppercase tracking-wide text-white mb-4"
                    >
                        {column.title}
                    </h3>
                    <ul class="space-y-2">
                        {#each column.links as link (link.href)}
                            <li>
                                <a
                                    href={link.href}
                                    class="text-sm text-stone-400 transition-colors hover:text-white"
                                >
                                    {link.label}
                                </a>
                            </li>
                        {/each}
                    </ul>
                </nav>
            {/each}
        </div>

        <!-- Copyright -->
        <div
            class="mt-12 border-t border-stone-800 pt-8 text-center text-sm text-stone-400"
        >
            &copy; {currentYear} theCourseForum. All rights reserved.
        </div>
    </PageContainer>
</footer>
