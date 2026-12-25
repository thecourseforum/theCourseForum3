# Caching Architecture

sv-tcf3 uses a **cache-until-invalidated** donut-hole design. Public pages are
cached indefinitely (long s-maxage) and evicted only when a write (review
create/delete/vote) purges the relevant cache tags.

---

## Header Contract

Every public-cacheable response emits THREE cache-related headers:

| Header          | Format                                                    | Consumer                             |
| --------------- | --------------------------------------------------------- | ------------------------------------ |
| `Cache-Control` | `public, s-maxage=604800, stale-while-revalidate=86400`   | All HTTP caches                      |
| `Cache-Tag`     | `course:123, instructor:45, subdept:CS` (comma-separated) | CloudFront invalidation by cache tag |
| `xkey`          | `course:123 instructor:45 subdept:CS` (space-separated)   | Varnish xkey vmod                    |

Both `Cache-Tag` and `xkey` are emitted simultaneously so the same app works
with Varnish locally and CloudFront in production without code changes.

Private responses (per-user data) emit only:

```
Cache-Control: private, no-store
```

`setPrivateNoStore()` may be called more than once per request. Without
JavaScript, a form POST runs the action and then the page's `load` in the same
request, and both must mark the response private. Mixing it with
`setPublicCache()` in one request still throws.

---

## Donut-Hole Rule

Public-cached pages are **anonymous** — byte-identical for all users. They MUST
NOT contain Set-Cookie headers, per-user data, or CSRF tokens.

Personalization (auth state, "your review" controls, your votes) is delivered
via the uncached `GET /me` endpoint and hydrated client-side. The /me response
carries `Cache-Control: private, no-store`.

**Invariant:** a response that calls `setPublicCache()` MUST NOT also set
cookies. Violating this leaks one user's session to all subsequent visitors
via the shared cache.

---

## Tag Taxonomy

| Tag pattern                     | Scope                         |
| ------------------------------- | ----------------------------- |
| `course:<id>`                   | Single course page            |
| `instructor:<id>`               | Single instructor page        |
| `course-instructor:<cid>:<iid>` | Course-instructor detail page |
| `subdept:<MNEMONIC>`            | Subject/subdepartment listing |
| `dept:<id>`                     | Department listing            |
| `school:<id>`                   | School listing                |
| `user-reviews:<userId>`         | User's "my reviews" page      |
| `search`                        | All search result pages       |
| `browse`                        | All browse pages              |
| `global`                        | Everything (batch imports)    |

---

## Precise Eviction Map

### Review create / delete / vote on course C by instructor I in subdept MN, dept D, by user U:

```
tagsForReviewWrite({ courseId: C, instructorId: I, subdeptMnemonic: "MN", deptId: D, userId: U })
```

Purges:

1. `course:C` — course page (aggregates changed)
2. `instructor:I` — instructor page (aggregates changed)
3. `course-instructor:C:I` — detail page
4. `subdept:MN` — subject listing (aggregates in cards)
5. `dept:D` — department listing
6. `user-reviews:U` — author's "my reviews"
7. `search` — search results (rating shown in results)
8. `browse` — browse pages (course counts / ratings)

### Batch imports (grade data, course catalog):

```
tagsForGradeImport()      → ["global"]
tagsForCourseDataImport() → ["global"]
```

A `global` purge evicts the entire cache. Use sparingly (admin batch jobs only).

---

## Purge Backends

Selection via `CACHE_PURGE_BACKEND` env var:

| Value        | Backend                    | Mechanism                                              |
| ------------ | -------------------------- | ------------------------------------------------------ |
| `none`       | `NoopPurger`               | Logs in dev, no-op in prod (safe default)              |
| `varnish`    | `VarnishXkeyPurger`        | `PURGE` request with `xkey-purge` header               |
| `cloudfront` | `CloudFrontCacheTagPurger` | `CreateInvalidation` with `#tag` paths (tag, not path) |

## CloudFront — Production

Production runs behind an SST `Router` whose CloudFront distribution has
[`CacheTagConfig`](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/invalidation-by-tags.html)
set to `HeaderName: Cache-Tag` (see `sst.config.ts`). CloudFront reads the
`Cache-Tag` header on origin responses and indexes each cached object by its tags.

On purge, `CloudFrontCacheTagPurger` calls `CreateInvalidation` on
`CLOUDFRONT_DISTRIBUTION_ID` with each tag prefixed by `#` (e.g. `#course:123`).
Multiple tags in one request are OR'd; every cached variant of a tagged object
is invalidated. Path invalidation is never used.

CloudFront limits to keep in mind:

- At most 50 tags per cached object (extra tags are ignored), 256 characters per tag.
- Tags are case-insensitive and may contain ASCII 33–126 except commas.
- Each tag counts as one invalidation path toward CloudFront's invalidation quotas and pricing.

The SST server function gets `CACHE_PURGE_BACKEND=cloudfront`,
`CLOUDFRONT_DISTRIBUTION_ID`, and an IAM policy allowing
`cloudfront:CreateInvalidation` on that distribution only.

`CacheTagConfig` requires the Pulumi AWS provider ≥ 7.31.0, so `sst.config.ts`
pins `providers.aws.version` (SST v4 bundles 7.20.0).

**Best-effort guarantee:** `purgeTags()` catches and logs any purge failure.
Write operations (review create/delete/vote) NEVER fail due to cache issues.

---

## Varnish xkey — Local Docker Setup

The docker-compose Varnish service uses the `xkey` vmod to tag and purge cached
objects by key. Below is a VCL sketch for the compose phase:

```vcl
vcl 4.1;

import xkey;

backend default {
    .host = "host.docker.internal";
    .port = "5173";
}

# ACL for purge requests (only from app container)
acl purge {
    "localhost";
    "172.16.0.0"/12;
}

sub vcl_recv {
    # PURGE requests — xkey soft-purge
    if (req.method == "PURGE") {
        if (!client.ip ~ purge) {
            return (synth(405, "Purge not allowed from this IP"));
        }
        # xkey-purge header contains space-separated tags
        if (req.http.xkey-purge) {
            set req.http.n-gone = xkey.softpurge(req.http.xkey-purge);
            return (synth(200, "Soft-purged " + req.http.n-gone + " objects"));
        }
        return (synth(400, "Missing xkey-purge header"));
    }

    # Private/uncached routes — always pass to backend
    if (req.url ~ "^/(me|api/|profile|auth/|reviews/new)") {
        return (pass);
    }

    # Strip cookies for public routes so Varnish can cache them.
    # The donut-hole model means public pages never need cookies.
    if (req.method == "GET" || req.method == "HEAD") {
        unset req.http.Cookie;
        return (hash);
    }

    # POST/PUT/DELETE always pass
    return (pass);
}

sub vcl_backend_response {
    # If backend sets Set-Cookie, do NOT cache (safety net for donut-hole)
    if (beresp.http.Set-Cookie) {
        set beresp.uncacheable = true;
        set beresp.ttl = 0s;
        return (deliver);
    }

    # Respect s-maxage from backend Cache-Control
    if (beresp.http.Cache-Control ~ "s-maxage") {
        # xkey vmod automatically reads the "xkey" response header
        # and associates those keys with the cached object.
        unset beresp.http.Set-Cookie;
        return (deliver);
    }

    # No explicit cache directive — use short default or pass
    set beresp.ttl = 60s;
    return (deliver);
}

sub vcl_deliver {
    # Remove internal xkey header from client responses (optional, security)
    unset resp.http.xkey;
}
```

### How it works:

1. **Cache on URL:** Varnish hashes by URL (cookies stripped for public routes).
2. **Tag association:** The `xkey` vmod reads the `xkey` response header from the
   backend and indexes the cached object by those keys.
3. **Purge:** The app sends `PURGE` requests with `xkey-purge: course:123 instructor:45`
   — Varnish soft-purges all objects tagged with ANY of those keys.
4. **Pass for private:** `/me`, `/api/*`, `/profile`, `/auth/*` always bypass cache.
5. **Set-Cookie safety:** If the backend accidentally sets Set-Cookie on a
   cacheable response, Varnish refuses to cache it (defense in depth).

### docker-compose service (sketch):

```yaml
services:
    varnish:
        image: varnish:7.6
        ports:
            - "8080:80"
        volumes:
            - ./ops/varnish/default.vcl:/etc/varnish/default.vcl:ro
        extra_hosts:
            - "host.docker.internal:host-gateway"
        environment:
            VARNISH_SIZE: 256m
        command: >
            varnishd -F
            -a :80
            -f /etc/varnish/default.vcl
            -s malloc,256m
            -p feature=+http2
```

---

## Usage Summary for Route Authors

```ts
import {
    setPublicCache,
    setPrivateNoStore,
    purgeTags,
    courseTag,
    instructorTag,
    subdeptTag,
    tagsForReviewWrite,
} from "$lib/server/cache";

// Public page load:
setPublicCache(setHeaders, [courseTag(id), subdeptTag(mnemonic)]);

// Private route:
setPrivateNoStore(setHeaders);

// After successful write:
await purgeTags(
    tagsForReviewWrite({
        courseId,
        instructorId,
        subdeptMnemonic,
        deptId,
        userId,
    }),
);
```
