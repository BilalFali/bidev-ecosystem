import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";

// NOTE: do not wire a `queue` override (e.g. memory-queue) here. It relies on
// a self-fetch kept alive past the triggering request via ctx.waitUntil, which
// the `handle_cross_request_promise_resolution` compatibility flag breaks
// under concurrent traffic ("promise was created by a request that has since
// ended"), surfacing as 500s on every ISR revalidation. Left on the default
// (dummy) queue: stale pages won't self-heal in the background, only on the
// next deploy — but that's a much smaller cost than a live error storm.
export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
});
