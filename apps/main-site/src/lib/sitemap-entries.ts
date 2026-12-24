import type { MetadataRoute } from "next";

const BASE = "https://www.bidev.dev";

export interface SitemapData {
  articles: {
    slug: string;
    publishedAt: string;
    isTroubleshooting: boolean;
    troubleshootingCategorySlug?: string;
  }[];
  questionSlugs: string[];
  snippetSlugs: string[];
  toolPaths: { path: string; popular?: boolean }[];
  learnSlugs: string[];
  products: { slug: string; updated_at: string }[];
  jobs: { slug: string; updated_at: string }[];
}

type Entry = MetadataRoute.Sitemap[number];

const page = (
  path: string,
  changeFrequency: Entry["changeFrequency"],
  priority: number,
  lastModified?: string,
): Entry => ({
  url: `${BASE}${path}`,
  // Left out when there is no real edit date: Google only trusts lastmod if
  // it is accurate, and the request time never is.
  ...(lastModified ? { lastModified } : {}),
  changeFrequency,
  priority,
});

export function buildSitemap(data: SitemapData): MetadataRoute.Sitemap {
  const troubleshootingCategories = new Set(
    data.articles
      .filter((a) => a.isTroubleshooting && a.troubleshootingCategorySlug)
      .map((a) => a.troubleshootingCategorySlug as string),
  );

  return [
    page("", "weekly", 1.0),
    page("/blog", "daily", 0.9),
    page("/topics", "daily", 0.9),
    page("/learn", "weekly", 0.8),
    page("/troubleshooting", "daily", 0.9),
    page("/tools", "monthly", 0.9),
    page("/snippets", "weekly", 0.9),
    page("/ui-examples", "weekly", 0.8),
    page("/resources", "weekly", 0.8),
    page("/flutter", "weekly", 0.8),
    page("/ai-tools", "weekly", 0.7),
    page("/about", "monthly", 0.5),
    page("/contact", "yearly", 0.4),
    page("/privacy-policy", "yearly", 0.3),
    page("/terms", "yearly", 0.3),
    page("/flutter-interview-questions", "weekly", 0.9),
    page("/products", "weekly", 0.9),
    page("/packages", "monthly", 0.8),
    // An empty jobs board is noindexed (see /jobs), so don't submit it.
    ...(data.jobs.length > 0 ? [page("/jobs", "daily", 0.8)] : []),

    ...data.learnSlugs.map((slug) => page(`/learn/${slug}`, "weekly", 0.7)),
    // Empty categories are noindexed, so only those with a guide belong here.
    ...[...troubleshootingCategories].map((slug) => page(`/troubleshooting/${slug}`, "weekly", 0.7)),

    // No entries for /products?category=X: filtering is client-side, so the
    // HTML and canonical are identical to plain /products.
    ...data.products.map((p) => page(`/products/${p.slug}`, "weekly", 0.8, p.updated_at)),
    ...data.toolPaths.map((t) => page(t.path, "monthly", t.popular ? 0.9 : 0.7)),
    // Category/difficulty/tag views under /flutter-interview-questions are
    // noindexed re-slices of the same pool, so only real questions are listed.
    ...data.questionSlugs.map((slug) => page(`/flutter-interview-questions/${slug}`, "monthly", 0.6)),
    ...data.jobs.map((j) => page(`/jobs/${j.slug}`, "daily", 0.6, j.updated_at)),
    ...data.snippetSlugs.map((slug) => page(`/snippets/${slug}`, "monthly", 0.7)),

    // Troubleshooting guides are served from /blog/<slug> too. The publish
    // date is used because articles.updated_at is bumped by every page view.
    ...data.articles.map((a) => page(`/blog/${a.slug}`, "monthly", 0.7, a.publishedAt)),
  ];
}
