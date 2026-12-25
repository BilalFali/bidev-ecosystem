"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Article } from "@/lib/articles";
import { filterPosts } from "@/lib/blog-filter";
import { formatDate } from "@/lib/utils";
import { AdSlot } from "@bidev/ui";
import { Button } from "@/components/ui/Button";

export type BlogPost = Pick<Article, "slug" | "title" | "summary" | "image" | "tags" | "author" | "publishedAt" | "readingTime">;

interface Props {
  allPosts: BlogPost[];
  topics: string[];
  tag?: string;
  query?: string;
}

export function BlogList({ allPosts, topics, tag = "", query = "" }: Props) {
  const posts = filterPosts(allPosts, tag, query);

  return (
    <>
      {/* Search */}
      <form className="mb-8" method="GET">
        <div className="flex gap-3 max-w-2xl">
          <input
            name="q"
            defaultValue={query}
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
          aria-current={!tag ? "page" : undefined}
          className={`text-sm transition-colors ${
            !tag ? "font-semibold text-accent-light" : "text-ink-muted hover:text-ink"
          }`}
        >
          All articles
        </Link>
        {topics.map((topic) => (
          <Link
            key={topic}
            href={`/blog?tag=${encodeURIComponent(topic)}`}
            aria-current={tag.toLowerCase() === topic.toLowerCase() ? "page" : undefined}
            className={`text-sm transition-colors ${
              tag.toLowerCase() === topic.toLowerCase()
                ? "font-semibold text-accent-light"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            {topic}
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
    </>
  );
}

/** Reads the topic and search text from the address, so /blog itself stays a static page. */
export function FilteredBlogList(props: Props) {
  const params = useSearchParams();
  const tag = params.get("tag") ?? "";
  const query = params.get("q") ?? "";
  return <BlogList key={query} {...props} tag={tag} query={query} />;
}
