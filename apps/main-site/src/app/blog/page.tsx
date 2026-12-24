import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getAllBlogArticles } from "@/lib/articles";
import { topTags } from "@/lib/topics";
import { formatDate } from "@/lib/utils";
import { pageMetadata, SITE_CONFIG } from "@/lib/seo";
import { collectionPageJsonLd } from "@bidev/shared";
import { AdSlot } from "@bidev/ui";
import { Button } from "@/components/ui/Button";

export const revalidate = 60;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string; q?: string }>;
}): Promise<Metadata> {
  const { tag, q } = await searchParams;
  return pageMetadata({
    title: "Blog – Flutter, Mobile Dev & Developer Tools",
    description: "In-depth Flutter tutorials, Firebase guides, mobile development articles, and AI tools for developers.",
    path: "/blog",
    // A tag filter or search query is a re-sliced view of the same 20-odd
    // articles as the main listing — noindex it so it doesn't compete with
    // the canonical /blog page for indexing.
    noindex: Boolean(tag || q),
  });
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string; q?: string }>;
}) {
  const { tag, q } = await searchParams;
  const allArticles = await getAllBlogArticles();
  const allTags     = topTags(allArticles, Number.POSITIVE_INFINITY);

  const activeTag = tag ?? "";
  const query     = q?.toLowerCase() ?? "";

  const posts = allArticles.filter((p) => {
    const matchTag = !activeTag || p.tags.some((t) => t.toLowerCase() === activeTag.toLowerCase());
    const matchQ   = !query    || p.title.toLowerCase().includes(query) || p.summary.toLowerCase().includes(query);
    return matchTag && matchQ;
  });

  const isBaseView = !activeTag && !query;
  const collectionSchema = isBaseView
    ? collectionPageJsonLd({
        name: "Developer Blog",
        description: "Flutter tutorials, Firebase guides, mobile dev patterns, and AI tools.",
        url: `${SITE_CONFIG.SITE_URL}/blog`,
        items: posts.slice(0, 20).map((p) => ({ name: p.title, url: `${SITE_CONFIG.SITE_URL}/blog/${p.slug}` })),
      })
    : null;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
      {collectionSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }} />
      )}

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

      {/* Search */}
      <form className="mb-8" method="GET">
        <div className="flex gap-3 max-w-2xl">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search articles..."
            className="flex-1 px-4 py-2.5 rounded-lg bg-bg-card border border-border text-ink placeholder:text-ink-faint focus:outline-none focus:border-accent text-sm transition-colors"
          />
          <Button type="submit" variant="secondary" size="md">Search</Button>
        </div>
      </form>

      {/* Top Ad */}
      <AdSlot type="banner" className="mb-10" />

      {/* Topic filters */}
      <div className="flex flex-wrap gap-x-5 gap-y-2 border-b border-border pb-5 mb-2">
        <Link
          href="/blog"
          aria-current={!activeTag ? "page" : undefined}
          className={`text-sm transition-colors ${
            !activeTag ? "font-semibold text-accent-light" : "text-ink-muted hover:text-ink"
          }`}
        >
          All articles
        </Link>
        {allTags.slice(0, 12).map(({ tag }) => (
          <Link
            key={tag}
            href={`/blog?tag=${encodeURIComponent(tag)}`}
            aria-current={activeTag.toLowerCase() === tag.toLowerCase() ? "page" : undefined}
            className={`text-sm transition-colors ${
              activeTag.toLowerCase() === tag.toLowerCase()
                ? "font-semibold text-accent-light"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            {tag}
          </Link>
        ))}
      </div>

      {/* Articles */}
      {posts.length === 0 ? (
        <div className="py-20 text-center text-sm text-ink-faint">
          No articles match your search. Try another topic or search term.
        </div>
      ) : (
        <div>
          {posts[0] && (
            <section aria-labelledby="latest-article-heading" className="py-8 sm:py-10">
              <p id="latest-article-heading" className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-accent-light">
                Latest article
              </p>
              <Link
                href={`/blog/${posts[0].slug}`}
                className="group grid overflow-hidden rounded-xl bg-bg-card transition-colors hover:bg-bg-elevated md:grid-cols-2"
              >
                <div className="relative aspect-[16/10] min-h-56 bg-bg-elevated md:aspect-auto md:min-h-[22rem]">
                  <Image
                    src={posts[0].image || `/api/og?title=${encodeURIComponent(posts[0].title)}`}
                    alt={posts[0].title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    priority
                  />
                </div>
                <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
                  {posts[0].tags[0] && (
                    <p className="mb-3 text-xs font-medium uppercase tracking-wide text-accent-light">
                      {posts[0].tags[0]}
                    </p>
                  )}
                  <h2 className="mb-3 text-2xl font-bold leading-tight text-ink transition-colors group-hover:text-accent-light sm:text-3xl">
                    {posts[0].title}
                  </h2>
                  <p className="mb-6 text-sm leading-relaxed text-ink-muted sm:text-base">
                    {posts[0].summary}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-faint">
                    <span className="font-medium text-ink-muted">{posts[0].author}</span>
                    <span aria-hidden="true">·</span>
                    <time dateTime={posts[0].publishedAt}>{formatDate(posts[0].publishedAt)}</time>
                    <span aria-hidden="true">·</span>
                    <span>{posts[0].readingTime} min read</span>
                  </div>
                </div>
              </Link>
            </section>
          )}

          {posts.slice(1).map((post, i) => (
            <div key={post.slug}>
              <Link
                href={`/blog/${post.slug}`}
                className="group flex gap-5 border-b border-border py-7 sm:gap-8 sm:py-8"
              >
                <div className="relative aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-lg bg-bg-elevated sm:aspect-video sm:w-44">
                  <Image
                    src={post.image || `/api/og?title=${encodeURIComponent(post.title)}`}
                    alt={post.title}
                    fill
                    sizes="(max-width: 640px) 112px, 176px"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-center">
                  {post.tags[0] && (
                    <p className="mb-2 text-xs font-medium uppercase tracking-wide text-accent-light">
                      {post.tags[0]}
                    </p>
                  )}
                  <h2 className="mb-2 text-lg font-bold leading-snug text-ink transition-colors group-hover:text-accent-light sm:text-xl">
                    {post.title}
                  </h2>
                  <p className="mb-3 line-clamp-2 text-sm leading-relaxed text-ink-muted">{post.summary}</p>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-faint sm:text-sm">
                    <span className="font-medium text-ink-muted">{post.author}</span>
                    <span aria-hidden="true">·</span>
                    <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                    <span aria-hidden="true">·</span>
                    <span>{post.readingTime} min read</span>
                  </div>
                </div>
              </Link>
              {/* In-article ad every 4 posts */}
              {(i + 1) % 4 === 0 && <AdSlot type="in-article" className="py-5" />}
            </div>
          ))}
        </div>
      )}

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
