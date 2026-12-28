export function localRedirectPath(value: string | null): string {
    return value && /^\/(?![/\\])[^\s\\]*$/.test(value) ? value : "/";
}
