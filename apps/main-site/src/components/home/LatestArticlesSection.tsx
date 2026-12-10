"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArticleCard } from "@/components/blog/ArticleCard";
import { SectionHeading } from "@/components/home/SectionHeading";
import type { Article } from "@/lib/articles";

interface Topic {
  tag: string;
  count: number;
}

export function LatestArticlesSection() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [total, setTotal] = useState(0);
  const [topics, setTopics] = useState<Topic[]>([]);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/home/latest-articles")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { articles: Article[]; total: number; topics: Topic[] } | null) => {
        if (cancelled || !data) return;
        setArticles(data.articles);
        setTotal(data.total);
        setTopics(data.topics);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      {articles.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full py-10">
          <SectionHeading eyebrow="guides" title="Latest articles" href="/blog" linkLabel={`All ${total} articles`} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article, i) => (
              <ArticleCard key={article.slug} article={article} priority={i < 3} />
            ))}
          </div>
        </section>
      )}

      {topics.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full py-10">
          <SectionHeading eyebrow="browse by topic" title="Find articles by topic" href="/topics" linkLabel="All topics" />
          <div className="flex flex-wrap gap-3">
            {topics.map(({ tag, count }) => (
              <Link
                key={tag}
                href={`/blog?tag=${encodeURIComponent(tag)}`}
                className="flex items-center gap-2 px-3.5 py-2 rounded-lg border border-border bg-bg-card text-sm text-ink hover:border-accent/40 hover:bg-bg-elevated transition-colors"
              >
                <span>{tag}</span>
                <span className="font-mono text-xs text-ink-faint">{count}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
