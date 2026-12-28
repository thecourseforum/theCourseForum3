export interface MePersonalization {
    isAuthenticated: boolean;
    user: {
        id: number;
        firstName: string;
        lastName: string;
        email: string;
        graduationYear?: string;
    } | null;
    /** Map of reviewId -> vote direction the user has cast */
    votes: Record<string, -1 | 1>;
    /** Set of reviewIds the user owns */
    ownedReviewIds: Set<string>;
}

export interface MeContext {
    me: MePersonalization;
    refresh: () => Promise<void>;
    ready: () => Promise<void>;
    clear: () => void;
    setVote: (reviewId: string, vote: -1 | 0 | 1) => void;
    setOwned: (reviewId: string, owned: boolean) => void;
}

// Svelte context keys are runtime values; the consumer supplies the value type
// to getContext<MeContext>() when reading it.
export const ME_CONTEXT = Symbol("me");

export const ANONYMOUS_ME: MePersonalization = {
    isAuthenticated: false,
    user: null,
    votes: {},
    ownedReviewIds: new Set(),
};
