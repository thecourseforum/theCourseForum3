const SNIPPET_LENGTH = 120;

export function reviewSnippet(text: string): string {
    const cleaned = text.trim().replace(/\s+/g, " ");
    if (cleaned.length <= SNIPPET_LENGTH) return cleaned;

    const head = cleaned.slice(0, SNIPPET_LENGTH);
    const lastSpace = head.lastIndexOf(" ");
    const end = lastSpace > 0 ? lastSpace : SNIPPET_LENGTH - 1;
    return head.slice(0, end) + "…";
}
