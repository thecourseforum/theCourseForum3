/**
 * Pluggable cache purge backend.
 *
 * Purging is BEST-EFFORT: failures are logged but never propagated to the
 * caller so that write operations (review create/delete/vote) always succeed
 * even if the cache layer is down.
 *
 * Backend selection via env var CACHE_PURGE_BACKEND:
 *   "none"       → NoopPurger (default; logs in dev)
 *   "varnish"    → VarnishXkeyPurger (HTTP PURGE with xkey header)
 */

import { randomUUID } from "node:crypto";
import { setTimeout } from "node:timers/promises";
import {
    CloudFrontClient,
    CreateInvalidationCommand,
} from "@aws-sdk/client-cloudfront";
import { env } from "$env/dynamic/private";

// ─── Interface ─────────────────────────────────────────────────────────────

export interface CachePurger {
    purge(tags: string[]): Promise<void>;
}

// ─── Implementations ───────────────────────────────────────────────────────

/**
 * No-op purger. Logs purge calls in development for debugging visibility.
 */
export class NoopPurger implements CachePurger {
    async purge(tags: string[]): Promise<void> {
        if (env.NODE_ENV !== "production") {
            console.debug(`[cache] NoopPurger.purge(${tags.join(", ")})`);
        }
    }
}

/**
 * Varnish xkey purger — issues a PURGE request with the `xkey` header
 * containing space-separated tags. Varnish's xkey vmod performs a
 * soft-purge (marks objects as stale) for all matching cache entries.
 *
 * Requires env: VARNISH_PURGE_URL (e.g. http://localhost:6081)
 */
export class VarnishXkeyPurger implements CachePurger {
    private url: string;

    constructor(url?: string) {
        this.url = url ?? env.VARNISH_PURGE_URL ?? "http://localhost:6081";
    }

    async purge(tags: string[]): Promise<void> {
        // xkey-purge header triggers soft-purge in Varnish xkey vmod
        const response = await fetch(this.url, {
            method: "PURGE",
            headers: {
                "xkey-purge": tags.join(" "),
            },
        });

        if (!response.ok) {
            throw new Error(
                `Varnish purge failed: ${response.status} ${response.statusText}`,
            );
        }
    }
}

export class CloudFrontCacheTagPurger implements CachePurger {
    private distributionId: string | undefined;
    private client: CloudFrontClient;

    constructor(distributionId?: string, client?: CloudFrontClient) {
        this.distributionId = distributionId ?? env.CLOUDFRONT_DISTRIBUTION_ID;
        this.client = client ?? new CloudFrontClient({});
    }

    async purge(tags: string[]): Promise<void> {
        if (!this.distributionId) {
            throw new Error(
                "CloudFront purge requires CLOUDFRONT_DISTRIBUTION_ID",
            );
        }

        const items = tags.map((tag) => `#${tag}`);

        await this.client.send(
            new CreateInvalidationCommand({
                DistributionId: this.distributionId,
                InvalidationBatch: {
                    CallerReference: randomUUID(),
                    Paths: { Quantity: items.length, Items: items },
                },
            }),
        );
    }
}

// ─── Factory ───────────────────────────────────────────────────────────────

/**
 * Select the cache purge backend based on CACHE_PURGE_BACKEND env var.
 * Defaults to NoopPurger when unset or set to "none".
 */
export function getPurger(): CachePurger {
    const backend = (env.CACHE_PURGE_BACKEND ?? "none").toLowerCase();

    switch (backend) {
        case "varnish":
            return new VarnishXkeyPurger();
        case "cloudfront":
            return new CloudFrontCacheTagPurger();
        case "none":
        default:
            return new NoopPurger();
    }
}

// ─── Convenience ───────────────────────────────────────────────────────────

/**
 * Purge the given cache tags using the configured backend.
 *
 * BEST-EFFORT: errors are logged and swallowed so that write operations
 * (review create/delete/vote) never fail due to cache infrastructure issues.
 *
 * Tags are deduplicated and empty strings are filtered before purging.
 *
 * @example
 * ```ts
 * // After a successful review creation:
 * await purgeTags(tagsForReviewWrite({ courseId, instructorId, subdeptMnemonic, deptId, userId }));
 * ```
 */
export async function purgeTags(tags: string[]): Promise<boolean> {
    // Deduplicate and filter empty/whitespace tags
    const cleaned = [...new Set(tags.filter((t) => t.trim().length > 0))];

    if (cleaned.length === 0) return true;

    try {
        const purger = getPurger();
        await purger.purge(cleaned);
        return true;
    } catch (error) {
        // Best-effort: log the failure but never throw into the caller.
        // A write must succeed even if the cache cannot be purged.
        console.error("[cache] purge failed (best-effort, swallowed):", error);
        return false;
    }
}

const PURGE_BATCH_SIZE = 100;
const PURGE_RETRY_DELAYS_MS = [250, 750];

export async function purgeTagsWithRetry(tags: string[]): Promise<boolean> {
    const unique = [...new Set(tags)];
    let batches: string[][] = [];
    for (let i = 0; i < unique.length; i += PURGE_BATCH_SIZE) {
        batches.push(unique.slice(i, i + PURGE_BATCH_SIZE));
    }

    for (const delay of [0, ...PURGE_RETRY_DELAYS_MS]) {
        if (delay) await setTimeout(delay);
        const failed: string[][] = [];
        for (const batch of batches) {
            if (!(await purgeTags(batch))) failed.push(batch);
        }
        batches = failed;
        if (batches.length === 0) return true;
    }
    return false;
}
