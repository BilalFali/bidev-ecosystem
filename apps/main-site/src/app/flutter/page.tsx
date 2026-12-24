import type { Metadata } from "next";
import Link from "next/link";
import { getAllBlogArticles } from "@/lib/articles";
import { formatDate } from "@/lib/utils";
import { pageMetadata } from "@/lib/seo";
import { AdSlot } from "@bidev/ui";
import { Building2, Flame, Zap, Palette, Package, Rocket } from "lucide-react";

// Built from a copy of the live content (scripts/build-with-content.mjs) and
// served as is: rendering it on the Worker exceeds the CPU limit. Redeploy to refresh.
export const dynamic = "force-static";

export const metadata: Metadata = pageMetadata({
  title: "Flutter Tutorials – Build Mobile Apps with Flutter & Dart",
  description: "Learn Flutter from scratch. Clean Architecture, Firebase, state management, animations, and production-ready patterns. Free tutorials by Bilal Fali.",
  path: "/flutter",
});

const TOPICS = [
  { icon: Building2, title: "Clean Architecture",  desc: "Domain, data & presentation layers", href: "/learn/architecture" },
  { icon: Flame,      title: "Firebase",             desc: "Auth, Firestore, FCM, Storage", href: "/learn/firebase" },
  { icon: Zap,        title: "State Management",    desc: "GetX, Bloc, Riverpod", href: "/learn/state-management" },
  { icon: Palette,    title: "UI & Animations",    desc: "Custom widgets & transitions", href: "/ui-examples" },
  { icon: Package,    title: "Packages & Plugins",  desc: "Best Flutter pub.dev packages", href: "/packages" },
  { icon: Rocket,     title: "App Store Deployment",desc: "Play Store & App Store guides", href: "/blog?tag=release" },
];

export default async function FlutterPage() {
  const all = await getAllBlogArticles();
  const posts = all.filter(p => p.tags.some(t => /flutter/i.test(t)));

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      {/* Hero */}
      <div className="mb-14 text-center">
        <span className="inline-block px-3 py-1 rounded-full border border-cyan-500/30 bg-cyan-500/8 text-cyan-400 text-xs font-medium mb-5">
          Flutter · Dart · Mobile Development
        </span>
        <h1 className="text-4xl sm:text-5xl font-bold text-ink mb-4">
          Master Flutter development
        </h1>
        <p className="text-ink-muted max-w-2xl mx-auto">
          Production-ready Flutter tutorials covering clean architecture, Firebase, state management,
          deployment, and practical app-development patterns.
        </p>
      </div>

      <AdSlot type="banner" className="mb-12" />

      {/* Topics grid */}
      <div className="mb-14">
        <h2 className="text-xl font-bold text-ink mb-6">Browse Topics</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TOPICS.map(t => (
            <Link key={t.title} href={t.href}
              className="group flex items-start gap-4 p-5 rounded-xl border border-border bg-bg-card hover:border-accent/30 hover:bg-bg-elevated transition-all">
              <t.icon className="w-6 h-6 flex-shrink-0 text-accent" strokeWidth={1.75} />
              <div>
                <h3 className="font-semibold text-ink group-hover:text-accent transition-colors">{t.title}</h3>
                <p className="text-xs text-ink-muted mt-0.5">{t.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Flutter articles */}
      <div>
        <h2 className="text-xl font-bold text-ink mb-6">Flutter Articles</h2>
        {posts.length === 0 ? (
          <div className="text-center py-16 text-ink-muted">
            <p>Flutter articles coming soon. <Link href="/blog" className="text-accent hover:underline">Browse all articles</Link></p>
          </div>
        ) : (
          <div className="grid gap-4">
            {posts.map(post => (
              <Link key={post.slug} href={`/blog/${post.slug}`}
                className="group flex flex-col sm:flex-row sm:items-center gap-4 p-5 rounded-xl border border-border bg-bg-card hover:border-accent/30 transition-all">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-ink group-hover:text-accent transition-colors">{post.title}</h3>
                  <p className="text-sm text-ink-muted mt-1 line-clamp-1">{post.summary}</p>
                </div>
                <div className="flex items-center divide-x divide-border text-xs text-ink-faint flex-shrink-0">
                  <span className="pr-2.5">{formatDate(post.publishedAt, {month:"short"})}</span>
                  <span className="pl-2.5">{post.readingTime} min</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
