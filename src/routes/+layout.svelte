<script lang="ts">
    import { onMount, setContext } from "svelte";
    import { SvelteSet } from "svelte/reactivity";
    import "../app.css";
    import { afterNavigate } from "$app/navigation";
    import { page } from "$app/state";
    import AppLayout from "$lib/components/layout/AppLayout.svelte";
    import type { MeContext, MePersonalization } from "$lib/types/me";
    import { ME_CONTEXT } from "$lib/types/me";
    import { ANONYMOUS_ME } from "$lib/types/me";
    import { rememberAccountInitials } from "$lib/utils/account-initials";
    import { withReturnPath } from "$lib/utils/return-path";

    let { children } = $props();

    let currentRoute = $derived(page.url.pathname);
    // This state belongs to this browser app instance, avoiding SSR/module
    // state leakage while allowing all routes to share personalization.
    let me = $state<MePersonalization>({
        ...ANONYMOUS_ME,
        votes: {},
        ownedReviewIds: new SvelteSet(),
    });

    let hydration = Promise.resolve();

    const meContext: MeContext = {
        me,
        refresh() {
            hydration = hydrateMe();
            return hydration;
        },
        ready: () => hydration,
        clear() {
            rememberAccountInitials(null);
            showSignIn();
            me.isAuthenticated = false;
            me.user = null;
            me.votes = {};
            me.ownedReviewIds = new SvelteSet();
        },
        setVote(reviewId, vote) {
            me.votes = {
                ...me.votes,
                ...(vote === 0 ? {} : { [reviewId]: vote }),
            };
            if (vote === 0) delete me.votes[reviewId];
        },
        setOwned(reviewId, owned) {
            const ownedReviewIds = new SvelteSet(me.ownedReviewIds);
            if (owned) ownedReviewIds.add(reviewId);
            else ownedReviewIds.delete(reviewId);
            me.ownedReviewIds = ownedReviewIds;
        },
    };
    setContext(ME_CONTEXT, meContext);

    onMount(() => {
        // The logged_in cookie is only a client-readable hint. The /api/me
        // endpoint still authenticates from the httpOnly session cookie.
        if (!hasLoggedInCookie()) return;

        void meContext.refresh();
    });

    afterNavigate(() => {
        if (!hasLoggedInCookie()) showSignIn();
    });

    function hasLoggedInCookie() {
        return document.cookie.split("; ").includes("logged_in=1");
    }

    function showSignIn() {
        document.documentElement.removeAttribute("data-logged-in");
    }

    async function hydrateMe(): Promise<void> {
        try {
            // credentials: include matches the Link preload and sends the
            // httpOnly session cookies to the same-origin endpoint.
            const response = await fetch("/api/me", {
                credentials: "include",
            });

            if (!response.ok) return;

            const data = (await response.json()) as {
                isAuthenticated: boolean;
                user: MePersonalization["user"];
                votes: MePersonalization["votes"];
                ownedReviewIds: string[];
            };

            if (!data.isAuthenticated) {
                meContext.clear();
                return;
            }

            me.isAuthenticated = true;
            me.user = data.user;
            rememberAccountInitials(data.user);
            me.votes = data.votes;
            me.ownedReviewIds = new SvelteSet(data.ownedReviewIds);
        } catch {
            // Keep the anonymous shell if personalization is unavailable.
        }
    }
</script>

<AppLayout
    {currentRoute}
    signInHref={withReturnPath("/auth/login", page.url)}
    showSearch={currentRoute !== "/"}
    searchQuery={currentRoute === "/search"
        ? (page.url.searchParams.get("q") ?? "")
        : ""}
    {me}
>
    {@render children()}
</AppLayout>
