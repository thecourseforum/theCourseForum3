import { beforeEach, describe, expect, it, vi } from "vitest";

const { set, where } = vi.hoisted(() => {
    const where = vi.fn();
    return { where, set: vi.fn(() => ({ where })) };
});
vi.mock("$env/dynamic/private", () => ({ env: {} }));
vi.mock("$lib/server/db", () => ({ db: { update: () => ({ set }) } }));
vi.mock("$lib/server/auth", () => ({
    globalSignOut: vi.fn(),
    clearSession: vi.fn(),
}));

import { actions, load } from "../../../routes/profile/+page.server";

function profileEvent(fields: Record<string, string>) {
    const headers: Record<string, string> = {};
    const event = {
        request: new Request("http://localhost/profile?/save", {
            method: "POST",
            body: new URLSearchParams(fields),
        }),
        locals: {
            user: {
                id: 1,
                username: "mst3k",
                email: "mst3k@virginia.edu",
                firstName: "Old",
                lastName: "Name",
                graduationYear: 2026,
                computingId: "mst3k",
            },
        },
        setHeaders: (values: Record<string, string>) => {
            for (const [key, value] of Object.entries(values)) {
                if (key in headers) {
                    throw new Error(`"${key}" header is already set`);
                }
                headers[key] = value;
            }
        },
    };
    return { headers, event };
}

async function submitWithoutJavaScript(fields: Record<string, string>) {
    const { headers, event } = profileEvent(fields);
    const form = await actions.save(
        event as unknown as Parameters<typeof actions.save>[0],
    );
    const data = await load(event as unknown as Parameters<typeof load>[0]);
    if (!data) throw new Error("Expected profile data");
    return { headers, form, data };
}

describe("saving the profile without JavaScript", () => {
    beforeEach(() => vi.clearAllMocks());

    it("renders the page with the saved values", async () => {
        const { headers, data } = await submitWithoutJavaScript({
            firstName: "New",
            lastName: "Person",
            graduationYear: "",
        });

        expect(where).toHaveBeenCalledOnce();
        expect(data.me.user).toMatchObject({
            id: 1,
            email: "mst3k@virginia.edu",
            firstName: "New",
            lastName: "Person",
            graduationYear: undefined,
        });
        expect(data.user).toEqual({
            firstName: "New",
            lastName: "Person",
            graduationYear: "",
        });
        expect(headers).toEqual({ "Cache-Control": "private, no-store" });
    });

    it("keeps the stored name when the input is invalid", async () => {
        const { headers, form, data } = await submitWithoutJavaScript({
            firstName: "",
            lastName: "Person",
            graduationYear: "",
        });

        expect(set).not.toHaveBeenCalled();
        expect(form).toMatchObject({ status: 400 });
        expect(data.me.user).toMatchObject({
            firstName: "Old",
            lastName: "Name",
        });
        expect(headers).toEqual({ "Cache-Control": "private, no-store" });
    });
});
