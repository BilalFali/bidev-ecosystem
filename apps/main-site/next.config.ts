import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import { ARTICLE_REDIRECTS } from "./src/lib/article-redirects";

initOpenNextCloudflareForDev();

const nextConfig: NextConfig = {
  output:          "standalone",
  typescript:     { ignoreBuildErrors: false },
  poweredByHeader: false,
  compress:        true,

  images: {
    loader:     "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes:  [16, 32, 48, 64, 96, 128, 256],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "raw.githubusercontent.com" },
      { protocol: "https", hostname: "github.com" },
      { protocol: "https", hostname: "*.r2.dev" },
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },

  transpilePackages: ["@bidev/ui", "@bidev/shared"],

  redirects: async () => [
    {
      // GSC reports this exact path submitted with 1 error, never read —
      // the real file is /sitemap.xml.
      source: "/sitemap",
      destination: "/sitemap.xml",
      permanent: true,
    },
    ...Object.entries(ARTICLE_REDIRECTS).map(([from, to]) => ({
      source: `/blog/${from}`,
      destination: `/blog/${to}`,
      permanent: true,
    })),
  ],

  headers: async () => [
    // Filtered views of /blog show the same articles, so keep them out of search results.
    ...["tag", "q"].map((key) => ({
      source: "/blog",
      has: [{ type: "query" as const, key }],
      headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
    })),
    {
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options",    value: "nosniff" },
        { key: "X-Frame-Options",           value: "DENY" },
        { key: "Referrer-Policy",           value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy",        value: "camera=(), microphone=(), geolocation=()" },
      ],
    },
    {
      // Long cache for static assets (Next.js handles cache-busting via hashed filenames)
      source: "/_next/static/(.*)",
      headers: [
        { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
      ],
    },
    {
      source: "/fonts/(.*)",
      headers: [
        { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
      ],
    },
  ],
};

export default nextConfig;
