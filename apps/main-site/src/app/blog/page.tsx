import type { Metadata } from "next";
import { Suspense } from "react";
import { getAllBlogArticles } from "@/lib/articles";
import { topTags } from "@/lib/topics";
import { pageMetadata, SITE_CONFIG } from "@/lib/seo";
import { collectionPageJsonLd } from "@bidev/shared";
import { BlogList, FilteredBlogList } from "@/components/blog/BlogList";
import { Button } from "@/components/ui/Button";

export const revalidate = false;

export const metadata: Metadata = pageMetadata({
  title: "Blog – Flutter, Mobile Dev & Developer Tools",
  description: "In-depth Flutter tutorials, Firebase guides, mobile development articles, and AI tools for developers.",
  path: "/blog",
});

export default async function BlogPage() {
  const allArticles = await getAllBlogArticles();
  const allTags     = topTags(allArticles, Number.POSITIVE_INFINITY);
  const list = {
    topics: allTags.slice(0, 12).map(({ tag }) => tag),
    allPosts: allArticles.map(({ slug, title, summary, image, tags, author, publishedAt, readingTime }) =>
      ({ slug, title, summary, image, tags, author, publishedAt, readingTime })),
  };
  const collectionSchema = collectionPageJsonLd({
    name: "Developer Blog",
    description: "Flutter tutorials, Firebase guides, mobile dev patterns, and AI tools.",
    url: `${SITE_CONFIG.SITE_URL}/blog`,
    items: allArticles.slice(0, 20).map((p) => ({ name: p.title, url: `${SITE_CONFIG.SITE_URL}/blog/${p.slug}` })),
  });

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }} />

      {/* Header */}
      <div className="mb-10">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-ink mb-4">Developer Blog</h1>
        <p className="text-ink-muted max-w-2xl mb-5">
          Flutter tutorials, Firebase guides, mobile dev patterns, and AI tools — written for developers who ship.
        </p>
        <p className="text-xs text-ink-faint">
          {allArticles.length} articles <span aria-hidden="true">·</span> {allTags.length} topics
        </p>
      </div>

      {/* The full list is in the HTML; the browser applies ?tag= and ?q=. */}
      <Suspense fallback={<BlogList {...list} />}>
        <FilteredBlogList {...list} />
      </Suspense>

      <div className="mt-10 flex flex-col gap-3 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-ink">Get more Flutter tips</h2>
          <p className="mt-1 text-sm text-ink-muted">Get weekly Flutter and developer tips.</p>
        </div>
        <Button href="/#newsletter" size="md">Subscribe</Button>
      </div>
    </div>
  );
}
