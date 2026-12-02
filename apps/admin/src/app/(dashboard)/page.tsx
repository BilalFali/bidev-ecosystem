import Link from "next/link";
import { FileText, Image as ImageIcon, TrendingUp, Plus, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { StatsCard } from "@/components/ui/StatsCard";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/utils";
import type { ArticleWithRelations } from "@/lib/types/database";

export const metadata = { title: "Overview" };

async function getStats() {
  try {
    const supabase = await createClient();
    const [
      { data: articleStats },
      { data: recentArticles },
      { count: mediaCount },
    ] = await Promise.all([
      supabase.from("articles").select(
        "COUNT(*) AS total, " +
        "COALESCE(SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END), 0) AS published, " +
        "COALESCE(SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END), 0) AS draft"
      ),
      supabase.from("articles_with_relations").select("*").order("updated_at", { ascending: false }).limit(6),
      supabase.from("media").select("*", { count: "exact", head: true }),
    ]);
    const counts = articleStats?.[0] as { total?: number; published?: number; draft?: number } | undefined;

    return {
      total: counts?.total ?? 0,
      published: counts?.published ?? 0,
      draft: counts?.draft ?? 0,
      media: mediaCount ?? 0,
      recentArticles: (recentArticles ?? []) as unknown as ArticleWithRelations[],
    };
  } catch {
    return { total: 0, published: 0, draft: 0, media: 0, recentArticles: [] as ArticleWithRelations[] };
  }
}

export default async function OverviewPage() {
  const stats = await getStats();

  return (
    <div className="max-w-5xl mx-auto animate-fade-in">
      <DashboardHeader
        title="Overview"
        description="Your content at a glance"
        actions={
          <Link href="/articles/new">
            <Button size="sm"><Plus className="w-3.5 h-3.5" />New Article</Button>
          </Link>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard label="Total Articles" value={stats.total} icon={FileText} />
        <StatsCard label="Published" value={stats.published} icon={TrendingUp} accent />
        <StatsCard label="Drafts" value={stats.draft} icon={FileText} />
        <StatsCard label="Media Files" value={stats.media} icon={ImageIcon} />
      </div>

      <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden mb-8">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-ink">Recent Articles</h2>
          <Link href="/articles" className="text-xs text-accent hover:text-accent-hover transition-colors">
            View all <ArrowRight className="inline w-3 h-3" />
          </Link>
        </div>

        {stats.recentArticles.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <FileText className="w-8 h-8 text-ink-faint mx-auto mb-3" />
            <p className="text-sm text-ink-muted">No articles yet.</p>
            <Link href="/articles/new" className="text-sm text-accent hover:underline mt-1 inline-block">
              Create your first article
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {stats.recentArticles.map(article => (
              <div key={article.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-bg-card/50 group">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-ink truncate">{article.title}</p>
                  <p className="text-xs text-ink-muted mt-0.5">
                    {article.category_name && <span className="text-accent mr-2">{article.category_name}</span>}
                    Updated {formatDate(article.updated_at)}
                  </p>
                </div>
                <StatusBadge status={article.status} />
                <Link href={`/articles/${article.id}/edit`} className="opacity-0 group-hover:opacity-100 text-xs text-ink-muted hover:text-ink">
                  Edit <ArrowRight className="inline w-3 h-3" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
