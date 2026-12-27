<script lang="ts">
    import { untrack } from "svelte";
    import { afterNavigate, beforeNavigate } from "$app/navigation";
    import type { MePersonalization } from "$lib/types/me";
    import { ANONYMOUS_ME } from "$lib/types/me";
    import { getAccountInitials } from "$lib/utils/account-initials";
    import { forgetRecentCourses } from "$lib/utils/recent-courses";
    import PageContainer from "$lib/components/layout/PageContainer.svelte";
    import SearchBar from "$lib/components/ui/SearchBar.svelte";
    import Dropdown from "$lib/components/ui/Dropdown.svelte";
    import Button from "$lib/components/ui/Button.svelte";
    import Icon from "$lib/components/ui/Icon.svelte";

    let {
        currentRoute = "/",
        signInHref = "/auth/login",
        showSearch = true,
        searchQuery = "",
        mode = "courses",
        me = ANONYMOUS_ME,
    }: {
        currentRoute?: string;
        signInHref?: string;
        showSearch?: boolean;
        searchQuery?: string;
        mode?: "courses" | "clubs";
        me?: MePersonalization;
    } = $props();

    let searchText = $state(untrack(() => searchQuery));
    let textBeforeNavigation = untrack(() => searchQuery);

    beforeNavigate(() => {
        textBeforeNavigation = searchText;
    });
    afterNavigate(() => {
        if (searchText === textBeforeNavigation) searchText = searchQuery;
    });

    let mobileMenuOpen = $state(false);
    let userDropdownOpen = $state(false);
    let darkMode = $state(false);

    let firstName = $derived(me.user?.firstName?.trim() ?? "");
    let lastName = $derived(me.user?.lastName?.trim() ?? "");
    let displayName = $derived(`${firstName} ${lastName}`.trim());
    let initials = $derived(getAccountInitials(me.user));

    function toggleTheme() {
        darkMode = !darkMode;
        if (typeof document !== "undefined") {
            document.documentElement.setAttribute(
                "data-theme",
                darkMode ? "dark" : "light",
            );
            try {
                localStorage.setItem("theme", darkMode ? "dark" : "light");
            } catch {
                // Keep the toggle working when browser storage is unavailable.
            }
        }
    }

    function toggleMobileMenu() {
        mobileMenuOpen = !mobileMenuOpen;
    }

    $effect(() => {
        if (typeof document !== "undefined") {
            darkMode =
                document.documentElement.getAttribute("data-theme") === "dark";
        }
    });

    let navLinks = $derived([
        {
            label: "Browse",
            href: "/browse",
            active: currentRoute.startsWith("/browse"),
        },
        {
            label: "About",
            href: "/about",
            active: currentRoute.startsWith("/about"),
        },
    ]);
</script>

<header class="sticky top-0 z-200 border-b border-border bg-bg">
    <PageContainer
        class="flex min-h-[calc(4rem-1px)] flex-wrap items-center gap-x-4 gap-y-2 max-md:py-2 md:flex-nowrap"
    >
        <!-- Logo -->
        <a
            href="/"
            class="flex shrink-0 items-center gap-2 text-fg hover:opacity-80 transition-opacity"
            aria-label="theCourseForum home"
        >
            <img src="/logo.svg" alt="" class="h-7 w-7" />
            <span class="hidden text-lg font-semibold sm:inline"
                >theCourseForum</span
            >
        </a>

        <!-- Desktop nav links -->
        <nav
            class="hidden items-center gap-1 md:flex"
            aria-label="Main navigation"
        >
            {#each navLinks as link (link.href)}
                <a
                    href={link.href}
                    class="rounded px-3 py-1.5 text-sm font-medium transition-colors duration-150
                        {link.active
                        ? 'text-fg bg-bg-muted'
                        : 'text-fg-muted hover:text-fg hover:bg-bg-muted'}"
                    aria-current={link.active ? "page" : undefined}
                >
                    {link.label}
                </a>
            {/each}
        </nav>

        <!-- Spacer -->
        <div class="flex-1 {showSearch ? 'md:hidden' : ''}"></div>

        {#if showSearch}
            <div
                class="order-last flex min-w-0 basis-full justify-end md:order-none md:flex-1 md:basis-0"
            >
                <div class="w-full md:max-w-96">
                    <SearchBar
                        placeholder="Search..."
                        bind:value={searchText}
                        {mode}
                    />
                </div>
            </div>
        {/if}

        <!-- Theme toggle -->
        <Button
            variant="ghost"
            size="sm"
            iconOnly
            onclick={toggleTheme}
            aria-label={darkMode
                ? "Switch to light theme"
                : "Switch to dark theme"}
        >
            <Icon name={darkMode ? "Sun" : "Moon"} size="sm" />
        </Button>

        <!-- User menu / Sign in -->
        {#if me.isAuthenticated && me.user}
            <Dropdown
                id="user-menu"
                align="right"
                bind:open={userDropdownOpen}
                triggerAriaLabel="User menu"
            >
                {#snippet trigger()}
                    <span
                        class="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-white"
                    >
                        {initials}
                    </span>
                {/snippet}
                <div class="px-3 py-2 border-b border-border">
                    {#if displayName}
                        <p class="text-sm font-medium text-fg">
                            {displayName}
                        </p>
                    {/if}
                    <p class="text-xs text-fg-muted">
                        {me.user?.email}
                    </p>
                </div>
                <a
                    href="/profile"
                    role="menuitem"
                    class="block px-3 py-2 text-sm text-fg rounded-md hover:bg-bg-muted transition-colors"
                >
                    My Profile
                </a>
                <a
                    href="/profile/reviews"
                    role="menuitem"
                    class="block px-3 py-2 text-sm text-fg rounded-md hover:bg-bg-muted transition-colors"
                >
                    My Reviews
                </a>
                <div class="border-t border-border mt-1 pt-1">
                    <form
                        method="post"
                        action="/auth/logout"
                        onsubmit={forgetRecentCourses}
                    >
                        <button
                            type="submit"
                            role="menuitem"
                            class="w-full text-left block px-3 py-2 text-sm text-danger rounded-md hover:bg-bg-muted transition-colors"
                        >
                            Sign Out
                        </button>
                    </form>
                </div>
            </Dropdown>
        {:else}
            <a
                href="/profile"
                aria-label="My Profile"
                class="hidden rounded p-2 hover:bg-bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors duration-150 in-data-logged-in:inline-flex"
            >
                <span
                    class="flex h-8 w-8 items-center justify-center rounded-full bg-border text-xs font-semibold text-fg-muted before:content-[var(--account-initials)] in-data-[logged-in=initials]:bg-primary in-data-[logged-in=initials]:text-white"
                >
                    <Icon
                        name="User"
                        size="sm"
                        class="in-data-[logged-in=initials]:hidden"
                    />
                </span>
            </a>
            <Button
                variant="primary"
                size="sm"
                href={signInHref}
                class="in-data-logged-in:hidden"
            >
                Sign In
            </Button>
        {/if}

        <!-- Mobile menu toggle -->
        <button
            type="button"
            class="inline-flex items-center justify-center rounded p-2 text-fg-muted hover:bg-bg-muted md:hidden
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            onclick={toggleMobileMenu}
        >
            <Icon name={mobileMenuOpen ? "X" : "Menu"} size="md" />
        </button>
    </PageContainer>

    <!-- Mobile menu panel -->
    {#if mobileMenuOpen}
        <nav
            class="border-b border-border bg-bg px-4 py-3 md:hidden"
            aria-label="Mobile navigation"
        >
            <div class="flex flex-col gap-1">
                {#each navLinks as link (link.href)}
                    <a
                        href={link.href}
                        class="rounded px-3 py-2 text-sm font-medium transition-colors
                            {link.active
                            ? 'text-fg bg-bg-muted'
                            : 'text-fg-muted hover:text-fg hover:bg-bg-muted'}"
                        aria-current={link.active ? "page" : undefined}
                    >
                        {link.label}
                    </a>
                {/each}
            </div>
        </nav>
    {/if}
</header>
