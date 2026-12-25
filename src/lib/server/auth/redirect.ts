const BASE_ORIGIN = "http://localhost";

export function localRedirectPath(value: string | null): string {
    if (!value?.startsWith("/") || !URL.canParse(value, BASE_ORIGIN)) {
        return "/";
    }

    const { origin, pathname, search, hash } = new URL(value, BASE_ORIGIN);
    if (origin !== BASE_ORIGIN || pathname.startsWith("//")) return "/";

    return pathname + search + hash;
}
