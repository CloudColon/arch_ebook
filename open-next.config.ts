import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Cloudflare Workers build (`npx opennextjs-cloudflare build`). Prerendered pages are served read-only from
// Workers Static Assets; orders live in D1 and are always read at request time, so nothing needs regenerating.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
