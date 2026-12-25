import { describe, it, expect } from "vitest";
import { setPublicCache, setPrivateNoStore, setPrivateShort } from "./headers";

function captureHeaders(): {
    captured: Record<string, string>;
    setHeaders: (headers: Record<string, string>) => void;
} {
    const captured: Record<string, string> = {};
    const setHeaders = (headers: Record<string, string>) => {
        Object.assign(captured, headers);
    };
    return { captured, setHeaders };
}

function requestHeaders() {
    const headers: Record<string, string> = {};
    const setHeaders = (values: Record<string, string>) => {
        for (const [key, value] of Object.entries(values)) {
            const name = key.toLowerCase();
            if (name in headers) {
                throw new Error(`"${key}" header is already set`);
            }
            headers[name] = value;
        }
    };
    return { headers, setHeaders };
}

describe("setPublicCache", () => {
    it("emits default Cache-Control with s-maxage=604800 and swr=86400", () => {
        const { captured, setHeaders } = captureHeaders();
        setPublicCache(setHeaders, ["course:1", "subdept:CS"]);

        expect(captured["Cache-Control"]).toBe(
            "public, s-maxage=604800, stale-while-revalidate=86400",
        );
    });

    it("emits Cache-Tag as comma-separated tags", () => {
        const { captured, setHeaders } = captureHeaders();
        setPublicCache(setHeaders, ["course:1", "subdept:CS", "search"]);

        expect(captured["Cache-Tag"]).toBe("course:1, subdept:CS, search");
    });

    it("emits xkey as space-separated tags", () => {
        const { captured, setHeaders } = captureHeaders();
        setPublicCache(setHeaders, ["course:1", "subdept:CS", "search"]);

        expect(captured["xkey"]).toBe("course:1 subdept:CS search");
    });

    it("respects custom sMaxAge and swr options", () => {
        const { captured, setHeaders } = captureHeaders();
        setPublicCache(setHeaders, ["browse"], {
            sMaxAge: 3600,
            swr: 600,
        });

        expect(captured["Cache-Control"]).toBe(
            "public, s-maxage=3600, stale-while-revalidate=600",
        );
    });

    it("handles a single tag correctly", () => {
        const { captured, setHeaders } = captureHeaders();
        setPublicCache(setHeaders, ["global"]);

        expect(captured["Cache-Tag"]).toBe("global");
        expect(captured["xkey"]).toBe("global");
    });

    it("handles empty tags array (edge case)", () => {
        const { captured, setHeaders } = captureHeaders();
        setPublicCache(setHeaders, []);

        expect(captured["Cache-Tag"]).toBe("");
        expect(captured["xkey"]).toBe("");
        expect(captured["Cache-Control"]).toBe(
            "public, s-maxage=604800, stale-while-revalidate=86400",
        );
    });
});

describe("setPrivateNoStore", () => {
    it("emits 'private, no-store' Cache-Control", () => {
        const { captured, setHeaders } = captureHeaders();
        setPrivateNoStore(setHeaders);

        expect(captured["Cache-Control"]).toBe("private, no-store");
    });

    it("does not emit Cache-Tag or xkey headers", () => {
        const { captured, setHeaders } = captureHeaders();
        setPrivateNoStore(setHeaders);

        expect(captured["Cache-Tag"]).toBeUndefined();
        expect(captured["xkey"]).toBeUndefined();
    });

    it("can be called by both the action and the load of one request", () => {
        const { headers, setHeaders } = requestHeaders();
        setPrivateNoStore(setHeaders);
        setPrivateNoStore(setHeaders);

        expect(headers).toEqual({ "cache-control": "private, no-store" });
    });

    it("sets the header on every request", () => {
        const first = requestHeaders();
        const second = requestHeaders();
        setPrivateNoStore(first.setHeaders);
        setPrivateNoStore(second.setHeaders);

        expect(second.headers["cache-control"]).toBe("private, no-store");
    });

    it("still throws when the response is already public", () => {
        const { setHeaders } = requestHeaders();
        setPublicCache(setHeaders, ["browse"]);

        expect(() => setPrivateNoStore(setHeaders)).toThrow("already set");
        expect(() => setPrivateNoStore(setHeaders)).toThrow("already set");
    });

    it("does not let a private response become public", () => {
        const { headers, setHeaders } = requestHeaders();
        setPrivateNoStore(setHeaders);

        expect(() => setPublicCache(setHeaders, ["browse"])).toThrow(
            "already set",
        );
        expect(headers).toEqual({ "cache-control": "private, no-store" });
    });
});

describe("setPrivateShort", () => {
    it("emits 'private, max-age=<N>' Cache-Control", () => {
        const { captured, setHeaders } = captureHeaders();
        setPrivateShort(setHeaders, 60);

        expect(captured["Cache-Control"]).toBe("private, max-age=60");
    });

    it("supports arbitrary max-age values", () => {
        const { captured, setHeaders } = captureHeaders();
        setPrivateShort(setHeaders, 300);

        expect(captured["Cache-Control"]).toBe("private, max-age=300");
    });

    it("does not emit Cache-Tag or xkey headers", () => {
        const { captured, setHeaders } = captureHeaders();
        setPrivateShort(setHeaders, 120);

        expect(captured["Cache-Tag"]).toBeUndefined();
        expect(captured["xkey"]).toBeUndefined();
    });
});
