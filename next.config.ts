import type { NextConfig } from "next";

// Two builds from one codebase:
//   npm run build       the real store: server orders, signed access cookie, payment gateway callbacks.
//   npm run build:demo  a static demo for GitHub Pages: no server, orders and access live in the browser.
// Route files ending in .srv.tsx / .srv.ts exist only in the real build; .demo.tsx only in the demo.
const demo = process.env.NEXT_PUBLIC_DEMO === "1";

const turbopack: NextConfig["turbopack"] = {
  rules: {
    "*.css": {
      loaders: ["@tailwindcss/turbopack"],
      as: "*.css",
    },
  },
};

const nextConfig: NextConfig = demo
  ? {
      output: "export",
      basePath: process.env.PAGES_BASE_PATH ?? "/knowledgebag",
      trailingSlash: true,
      images: { unoptimized: true },
      pageExtensions: ["demo.tsx", "tsx", "ts"],
      turbopack,
    }
  : {
      // No cacheComponents / partialPrefetching: OpenNext on Workers does not support them yet
      // (pages hang with a cross-request promise error), and no page uses "use cache".
      pageExtensions: ["srv.tsx", "srv.ts", "tsx", "ts"],
      turbopack,
    };

export default nextConfig;

// `next dev` for the real store gets the Workers bindings (D1 orders, R2 book PDF) from wrangler's local simulation.
if (!demo && process.env.NODE_ENV === "development") {
  void import("@opennextjs/cloudflare").then((m) => m.initOpenNextCloudflareForDev());
}
