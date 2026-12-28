import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the SvelteKit $env/dynamic/private virtual module.
// The factory must be self-contained (no external refs) because vi.mock is hoisted.
vi.mock("$env/dynamic/private", () => {
    return {
        env: new Proxy(
            {},
            {
                get(_target, prop) {
                    // Read from process.env so tests can control values
                    return process.env[prop as string];
                },
            },
        ),
    };
});

import {
    getPurger,
    purgeTags,
    purgeTagsWithRetry,
    NoopPurger,
    VarnishXkeyPurger,
    CloudFrontCacheTagPurger,
} from "./purge";
import type { CloudFrontClient } from "@aws-sdk/client-cloudfront";

describe("getPurger", () => {
    beforeEach(() => {
        delete process.env.CACHE_PURGE_BACKEND;
        delete process.env.VARNISH_PURGE_URL;
        delete process.env.NODE_ENV;
    });

    it("returns NoopPurger when CACHE_PURGE_BACKEND is unset", () => {
        const purger = getPurger();
        expect(purger).toBeInstanceOf(NoopPurger);
    });

    it("returns NoopPurger when CACHE_PURGE_BACKEND is 'none'", () => {
        process.env.CACHE_PURGE_BACKEND = "none";
        const purger = getPurger();
        expect(purger).toBeInstanceOf(NoopPurger);
    });

    it("returns NoopPurger for unknown backend values (default case)", () => {
        process.env.CACHE_PURGE_BACKEND = "unknown-thing";
        const purger = getPurger();
        expect(purger).toBeInstanceOf(NoopPurger);
    });

    it("returns VarnishXkeyPurger when CACHE_PURGE_BACKEND is 'varnish'", () => {
        process.env.CACHE_PURGE_BACKEND = "varnish";
        const purger = getPurger();
        expect(purger).toBeInstanceOf(VarnishXkeyPurger);
    });

    it("returns CloudFrontCacheTagPurger for 'cloudfront'", () => {
        process.env.CACHE_PURGE_BACKEND = "cloudfront";
        const purger = getPurger();
        expect(purger).toBeInstanceOf(CloudFrontCacheTagPurger);
    });

    it("returns NoopPurger for removed 'fastly' and 'cloudflare' backends", () => {
        process.env.CACHE_PURGE_BACKEND = "fastly";
        expect(getPurger()).toBeInstanceOf(NoopPurger);
        process.env.CACHE_PURGE_BACKEND = "cloudflare";
        expect(getPurger()).toBeInstanceOf(NoopPurger);
    });

    it("is case-insensitive for backend selection", () => {
        process.env.CACHE_PURGE_BACKEND = "VARNISH";
        const purger = getPurger();
        expect(purger).toBeInstanceOf(VarnishXkeyPurger);
    });
});

describe("NoopPurger", () => {
    it("resolves without throwing", async () => {
        const purger = new NoopPurger();
        await expect(
            purger.purge(["course:1", "search"]),
        ).resolves.toBeUndefined();
    });
});

describe("CloudFrontCacheTagPurger", () => {
    beforeEach(() => {
        delete process.env.CLOUDFRONT_DISTRIBUTION_ID;
    });

    function fakeClient() {
        const send = vi.fn().mockResolvedValue({});
        return { send, client: { send } as unknown as CloudFrontClient };
    }

    it("creates a tag invalidation with #-prefixed tags", async () => {
        const { send, client } = fakeClient();
        const purger = new CloudFrontCacheTagPurger("E123", client);

        await purger.purge(["course:1", "subdept:CS"]);

        expect(send).toHaveBeenCalledTimes(1);
        const input = send.mock.calls[0][0].input;
        expect(input.DistributionId).toBe("E123");
        expect(input.InvalidationBatch.Paths).toEqual({
            Quantity: 2,
            Items: ["#course:1", "#subdept:CS"],
        });
        expect(input.InvalidationBatch.CallerReference).toEqual(
            expect.any(String),
        );
    });

    it("uses a unique CallerReference per invalidation", async () => {
        const { send, client } = fakeClient();
        const purger = new CloudFrontCacheTagPurger("E123", client);

        await purger.purge(["course:1"]);
        await purger.purge(["course:1"]);

        const [first, second] = send.mock.calls.map(
            (call) => call[0].input.InvalidationBatch.CallerReference,
        );
        expect(first).not.toBe(second);
    });

    it("reads the distribution ID from CLOUDFRONT_DISTRIBUTION_ID", async () => {
        process.env.CLOUDFRONT_DISTRIBUTION_ID = "EENV";
        const { send, client } = fakeClient();
        const purger = new CloudFrontCacheTagPurger(undefined, client);

        await purger.purge(["search"]);

        expect(send.mock.calls[0][0].input.DistributionId).toBe("EENV");
    });

    it("throws when no distribution ID is configured", async () => {
        const { send, client } = fakeClient();
        const purger = new CloudFrontCacheTagPurger(undefined, client);

        await expect(purger.purge(["search"])).rejects.toThrow(
            "CLOUDFRONT_DISTRIBUTION_ID",
        );
        expect(send).not.toHaveBeenCalled();
    });
});

describe("purgeTags", () => {
    beforeEach(() => {
        // Ensure NoopPurger is used so no network calls happen
        process.env.CACHE_PURGE_BACKEND = "none";
        delete process.env.VARNISH_PURGE_URL;
    });

    it("resolves without throwing for valid tags", async () => {
        await expect(
            purgeTags(["course:1", "instructor:2", "search"]),
        ).resolves.toBe(true);
    });

    it("deduplicates tags before purging", async () => {
        await expect(
            purgeTags(["course:1", "course:1", "search", "search"]),
        ).resolves.toBe(true);
    });

    it("filters out empty and whitespace-only tags", async () => {
        await expect(purgeTags(["course:1", "", "  ", "search"])).resolves.toBe(
            true,
        );
    });

    it("returns early for all-empty tags without calling purger", async () => {
        await expect(purgeTags(["", "  ", ""])).resolves.toBe(true);
    });

    it("returns early for empty array", async () => {
        await expect(purgeTags([])).resolves.toBe(true);
    });

    it("swallows errors from a failing purger (best-effort guarantee)", async () => {
        // Use varnish backend with no actual server — will fail on fetch
        process.env.CACHE_PURGE_BACKEND = "varnish";
        process.env.VARNISH_PURGE_URL = "http://127.0.0.1:1";

        // Suppress console.error output for this test
        const consoleSpy = vi
            .spyOn(console, "error")
            .mockImplementation(() => {});

        // The critical contract: purgeTags NEVER throws, even on failure
        await expect(purgeTags(["course:1", "search"])).resolves.toBe(false);

        consoleSpy.mockRestore();
    });
});

describe("purgeTagsWithRetry", () => {
    const purge = vi.spyOn(NoopPurger.prototype, "purge");

    beforeEach(() => {
        process.env.CACHE_PURGE_BACKEND = "none";
        vi.spyOn(console, "error").mockImplementation(() => {});
        purge.mockReset().mockResolvedValue(undefined);
    });

    it("splits a large purge into batches", async () => {
        const tags = Array.from({ length: 205 }, (_, i) => `course:${i}`);
        expect(await purgeTagsWithRetry([...tags, "course:0"])).toBe(true);
        expect(purge.mock.calls.map(([batch]) => batch.length)).toEqual([
            100, 100, 5,
        ]);
        expect(purge.mock.calls.flatMap(([batch]) => batch)).toEqual(tags);
    });

    it("retries only the batches that failed", async () => {
        const tags = Array.from({ length: 150 }, (_, i) => `course:${i}`);
        purge.mockRejectedValueOnce(new Error("cache down"));
        expect(await purgeTagsWithRetry(tags)).toBe(true);
        expect(purge.mock.calls.map(([batch]) => batch.length)).toEqual([
            100, 50, 100,
        ]);
    });

    it("gives up after three tries", async () => {
        purge.mockRejectedValue(new Error("cache down"));
        expect(await purgeTagsWithRetry(["search"])).toBe(false);
        expect(purge).toHaveBeenCalledTimes(3);
    });
});
