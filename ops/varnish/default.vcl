vcl 4.1;

import xkey;

backend default {
    .host = "host.docker.internal";
    .port = "5173";
}

# ACL for purge requests (only from app container / internal network)
acl purge {
    "localhost";
    "172.16.0.0"/12;
    "192.168.0.0"/16;
    "10.0.0.0"/8;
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
    # Remove internal xkey header from client responses (security)
    unset resp.http.xkey;
}
