// How the site runs on Cloudflare Workers (OpenNext adapter).
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import { withRegionalCache } from "@opennextjs/cloudflare/overrides/incremental-cache/regional-cache";
import doShardedTagCache from "@opennextjs/cloudflare/overrides/tag-cache/do-sharded-tag-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";

export default defineCloudflareConfig({
  // built pages and cached data live in R2, with a copy at the nearest data centre
  incrementalCache: withRegionalCache(r2IncrementalCache, { mode: "long-lived", bypassTagCacheOnCacheHit: true }),
  // remembers when a dashboard save refreshed a tag, so every visitor sees the new content
  tagCache: doShardedTagCache({ baseShardSize: 12 }),
  queue: doQueue,
});
