const BASE_ORIGIN = "http://localhost";

export function localRedirectPath(value: string | null): string {
    if (!value?.startsWith("/") || !URL.canParse(value, BASE_ORIGIN)) {
        return "/";
    }

    const { origin, pathname, search, hash } = new URL(value, BASE_ORIGIN);
    if (origin !== BASE_ORIGIN || pathname.startsWith("//")) return "/";

    return pathname + search + hash;
}

export function returnPath(url: URL): string {
    if (url.pathname.startsWith("/auth/")) {
        const path = localRedirectPath(url.searchParams.get("redirectTo"));
        return path.startsWith("/auth/") ? "/" : path;
    }

    const search = url.search.replace(/^\?\/[^&]*&?/, "?");
    return localRedirectPath(url.pathname + search);
}

export function withReturnPath(href: string, url: URL): string {
    const path = returnPath(url);
    if (path === "/") return href;

    const separator = href.includes("?") ? "&" : "?";
    return `${href}${separator}redirectTo=${encodeURIComponent(path)}`;
}
