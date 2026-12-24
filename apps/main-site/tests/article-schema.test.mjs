import { test } from "node:test";
import assert from "node:assert/strict";
import { articleJsonLd } from "../../../packages/shared/src/seo.ts";

test("article structured data does not claim a size for the cover image", () => {
  const { image } = articleJsonLd({ title: "T", description: "D", slug: "s", publishedAt: "2026-01-01", author: "A", siteUrl: "https://s.dev", image: "https://s.dev/a.webp" });
  assert.deepEqual(image, { "@type": "ImageObject", url: "https://s.dev/a.webp" });
});
