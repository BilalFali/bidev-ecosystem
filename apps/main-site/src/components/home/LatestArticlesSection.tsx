import Link from "next/link";
import { ArticleCard } from "@/components/blog/ArticleCard";
import { SectionHeading } from "@/components/home/SectionHeading";
import { getAllBlogArticles } from "@/lib/articles";
import { topTags } from "@/lib/topics";

export async function LatestArticlesSection() {
  const all = await getAllBlogArticles();
  const articles = all.slice(0, 6);
  const total = all.length;
  const topics = topTags(all, 8);

  return (
    <>
      {articles.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full py-10">
          <SectionHeading eyebrow="guides" title="Latest articles" href="/blog" linkLabel={`All ${total} articles`} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <ArticleCard key={article.slug} article={article} />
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
