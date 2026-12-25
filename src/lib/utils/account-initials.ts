import type { MePersonalization } from "$lib/types/me";

export const ACCOUNT_INITIALS_KEY = "account-initials";

export function getAccountInitials(user: MePersonalization["user"]): string {
    const first = user?.firstName?.trim().charAt(0) ?? "";
    const last = user?.lastName?.trim().charAt(0) ?? "";
    return first + last || (user?.email?.charAt(0).toUpperCase() ?? "");
}

export function rememberAccountInitials(user: MePersonalization["user"]) {
    try {
        const initials = getAccountInitials(user);
        if (initials) localStorage.setItem(ACCOUNT_INITIALS_KEY, initials);
        else localStorage.removeItem(ACCOUNT_INITIALS_KEY);
    } catch {
        return;
    }
}
