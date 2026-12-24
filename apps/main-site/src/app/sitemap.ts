import type { MetadataRoute } from "next";
import { getAllArticles } from "@/lib/articles";
import { getAllInterviewQuestions } from "@/lib/interview-questions";
import { getAllJobs } from "@/lib/jobs";
import { getAllProducts } from "@/lib/products";
import { LEARN_CATEGORIES } from "@/lib/learn";
import { SNIPPETS } from "@/lib/snippets";
import { TOOLS } from "@/lib/tools";
import { buildSitemap } from "@/lib/sitemap-entries";

// Built from a copy of the live content (scripts/build-with-content.mjs) and
// served as is: rendering it on the Worker exceeds the CPU limit. Redeploy to refresh.
export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, questions, products, jobs] = await Promise.all([
    getAllArticles(),
    getAllInterviewQuestions(),
    getAllProducts(),
    getAllJobs(),
  ]);

  return buildSitemap({
    articles,
    questionSlugs: questions.map((q) => q.slug),
    snippetSlugs: SNIPPETS.map((s) => s.slug),
    toolPaths: TOOLS.map((t) => ({ path: t.href, popular: t.popular })),
    learnSlugs: LEARN_CATEGORIES.map((c) => c.slug),
    products,
    jobs,
  });
}
