<script lang="ts">
    import { untrack } from "svelte";
    import { afterNavigate, beforeNavigate } from "$app/navigation";
    import type { MePersonalization } from "$lib/types/me";
    import { ANONYMOUS_ME } from "$lib/types/me";
    import { getAccountInitials } from "$lib/utils/account-initials";
    import PageContainer from "$lib/components/layout/PageContainer.svelte";
    import SearchBar from "$lib/components/ui/SearchBar.svelte";
    import Dropdown from "$lib/components/ui/Dropdown.svelte";
    import Button from "$lib/components/ui/Button.svelte";
    import Icon from "$lib/components/ui/Icon.svelte";

    let {
        currentRoute = "/",
        showSearch = true,
        searchQuery = "",
        mode = "courses",
        me = ANONYMOUS_ME,
    }: {
        currentRoute?: string;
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

<header
    class="sticky top-0 z-200 border-b border-[var(--border)] bg-[var(--bg)]"
>
    <PageContainer
        class="flex min-h-[calc(4rem-1px)] flex-wrap items-center gap-x-4 gap-y-2 max-md:py-2 md:flex-nowrap"
    >
        <!-- Logo -->
        <a
            href="/"
            class="flex shrink-0 items-center gap-2 text-[var(--fg)] hover:opacity-80 transition-opacity"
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
                        ? 'text-[var(--fg)] bg-[var(--bg-muted)]'
                        : 'text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg-muted)]'}"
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
                        class="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary)] text-xs font-semibold text-white"
                    >
                        {initials}
                    </span>
                {/snippet}
                <div class="px-3 py-2 border-b border-[var(--border)]">
                    {#if displayName}
                        <p class="text-sm font-medium text-[var(--fg)]">
                            {displayName}
                        </p>
                    {/if}
                    <p class="text-xs text-[var(--fg-muted)]">
                        {me.user?.email}
                    </p>
                </div>
                <a
                    href="/profile"
                    role="menuitem"
                    class="block px-3 py-2 text-sm text-[var(--fg)] rounded-md hover:bg-[var(--bg-muted)] transition-colors"
                >
                    My Profile
                </a>
                <a
                    href="/profile/reviews"
                    role="menuitem"
                    class="block px-3 py-2 text-sm text-[var(--fg)] rounded-md hover:bg-[var(--bg-muted)] transition-colors"
                >
                    My Reviews
                </a>
                <div class="border-t border-[var(--border)] mt-1 pt-1">
                    <form method="post" action="/auth/logout">
                        <button
                            type="submit"
                            role="menuitem"
                            class="w-full text-left block px-3 py-2 text-sm text-[var(--danger)] rounded-md hover:bg-[var(--bg-muted)] transition-colors"
                        >
                            Sign Out
                        </button>
                    </form>
                </div>
            </Dropdown>
        {:else}
            <span
                class="m-2 hidden h-8 w-8 items-center justify-center rounded-full bg-[var(--primary)] text-xs font-semibold text-white before:content-[var(--account-initials)] in-data-[account-loading=avatar]:flex"
                data-testid="saved-avatar"
                aria-hidden="true"
            ></span>
            <Button
                variant="primary"
                size="sm"
                href="/auth/login"
                class="in-data-account-loading:invisible in-data-[account-loading=avatar]:hidden"
            >
                Sign In
            </Button>
        {/if}

        <!-- Mobile menu toggle -->
        <button
            type="button"
            class="inline-flex items-center justify-center rounded p-2 text-[var(--fg-muted)] hover:bg-[var(--bg-muted)] md:hidden
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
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
            class="border-b border-[var(--border)] bg-[var(--bg)] px-4 py-3 md:hidden"
            aria-label="Mobile navigation"
        >
            <div class="flex flex-col gap-1">
                {#each navLinks as link (link.href)}
                    <a
                        href={link.href}
                        class="rounded px-3 py-2 text-sm font-medium transition-colors
                            {link.active
                            ? 'text-[var(--fg)] bg-[var(--bg-muted)]'
                            : 'text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg-muted)]'}"
                        aria-current={link.active ? "page" : undefined}
                    >
                        {link.label}
                    </a>
                {/each}
            </div>
        </nav>
    {/if}
</header>
