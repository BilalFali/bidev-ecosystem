import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata, SITE_CONFIG } from "@/lib/seo";
import { breadcrumbJsonLd, faqJsonLd } from "@bidev/shared";
import {
  INTERVIEW_CATEGORIES,
  DIFFICULTIES,
  getAllInterviewQuestions,
  getAllTagSlugs,
} from "@/lib/interview-questions";
import { QuestionCard } from "@/components/interview/QuestionCard";
import { NewsletterForm } from "@/components/ui/NewsletterForm";
import { Button } from "@/components/ui/Button";
import { AdSlot } from "@bidev/ui";

const { SITE_URL } = SITE_CONFIG;

// Built from a copy of the live content (scripts/build-with-content.mjs) and
// served as is: rendering it on the Worker exceeds the CPU limit. Redeploy to refresh.
export const dynamic = "force-static";

export const metadata: Metadata = pageMetadata({
  title: "Flutter Interview Questions & Answers (2026)",
  description:
    "Prepare for Flutter developer interviews with curated questions, explanations, code examples, and best practices.",
  path: "/flutter-interview-questions",
});

// What each category actually covers — shown under its card so a candidate
// can tell where they're weak before clicking through.
const CATEGORY_BLURBS: Record<string, string> = {
  fundamentals:
    "Core concepts every Flutter developer needs: widgets vs. elements, the build method, StatelessWidget vs. StatefulWidget, and how the framework actually renders a tree.",
  widgets:
    "How Flutter's widget tree works in practice — composition over inheritance, key widgets like ListView and Stack, and when to reach for a custom RenderObject.",
  dart:
    "Dart language mechanics that trip up interviewees: null safety, futures and streams, extension methods, mixins, and the type system Flutter is built on.",
  "state-management":
    "Provider, Riverpod, Bloc, and setState — when each fits, how they compare, and the trade-offs interviewers actually want you to articulate.",
  "async-programming":
    "Futures, async/await, Streams, and Isolates — how Dart handles concurrency without a traditional multi-threaded model.",
  navigation:
    "Navigator 1.0 vs. 2.0, go_router, deep linking, and the patterns for passing data between routes without losing state.",
  performance:
    "const constructors, avoiding unnecessary rebuilds, list virtualization, and the profiling tools that find real bottlenecks instead of guessed ones.",
  testing:
    "Unit tests, widget tests, and integration tests — what each one actually verifies, and how mocking fits into a testable architecture.",
  firebase:
    "Authentication, Firestore, Cloud Functions, and Crashlytics — the Firebase services Flutter teams reach for most, and the gotchas around each.",
  architecture:
    "Clean architecture, MVVM, feature-first folder structures, and the dependency rules that keep a growing Flutter codebase maintainable.",
  "advanced-flutter":
    "Platform channels, custom render objects, FFI, and the lower-level APIs that come up once an app outgrows the default widget toolkit.",
};

export default async function InterviewQuestionsHub() {
  const allQuestions = await getAllInterviewQuestions();
  const featured = allQuestions.slice(0, 8);
  const tags = (await getAllTagSlugs()).slice(0, 12);

  const breadcrumb = breadcrumbJsonLd([
    { name: "Home", url: SITE_URL },
    { name: "Flutter Interview Questions", url: `${SITE_URL}/flutter-interview-questions` },
  ]);

  const faq = faqJsonLd(
    featured.map((q) => ({ question: q.question, answer: q.shortAnswer }))
  );

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: featured.map((q, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: q.question,
      url: `${SITE_URL}/flutter-interview-questions/${q.slug}`,
    })),
  };

  return (
    <div className="flex flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }} />

      {/* ── HERO ─────────────────────────────────────────────────── */}
      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold text-ink mb-5 leading-tight">
          Flutter Interview Questions & Answers (2026)
        </h1>
        <p className="text-ink-muted max-w-2xl mx-auto mb-4 text-lg">
          Prepare for Flutter developer interviews with curated questions, explanations, code examples,
          and best practices.
        </p>
        <p className="text-ink-muted max-w-2xl mx-auto mb-8">
          Each question below comes with a full explanation and, where it matters, runnable code — not
          just a one-line answer to memorize. Work through them by category if you're filling a specific
          gap, or by difficulty if you're pacing a study plan toward a real interview.
        </p>
        {/* Difficulty is a real progression (Beginner → Advanced), so a
            connected rail earns its place here — unlike a generic 01/02/03. */}
        <div className="flex items-center justify-center gap-0 mb-4" role="list" aria-label="Browse by difficulty">
          {DIFFICULTIES.map((d, i) => (
            <div key={d} className="flex items-center">
              {i > 0 && <span className="w-6 h-px bg-border" aria-hidden="true" />}
              <Link
                href={`/flutter-interview-questions/${d.toLowerCase()}`}
                className="text-sm px-4 py-2 rounded-full border border-border bg-bg-card text-ink-muted hover:text-accent hover:border-accent/40 transition-colors"
              >
                {d}
              </Link>
            </div>
          ))}
        </div>
        <p className="text-sm text-ink-faint mb-6">
          {allQuestions.length}+ questions across {INTERVIEW_CATEGORIES.length} categories
        </p>
        <p className="text-sm text-ink-muted max-w-2xl mx-auto">
          Beginner covers what any working Flutter developer should know cold — widget basics, state,
          and navigation. Intermediate moves into the judgment calls interviewers probe for: why you'd
          choose one state management approach over another, how async code should be structured, and
          where performance actually breaks down. Advanced is architecture and the edges of the
          framework — platform channels, custom rendering, and the trade-offs that only show up at scale.
        </p>
      </section>

      {/* ── CATEGORIES (above the fold, ahead of featured questions) ── */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full py-10">
        <h2 className="text-lg font-semibold text-ink mb-4">Browse by Category</h2>
        <p className="text-sm text-ink-muted max-w-3xl mb-8">
          Each category below maps to a distinct slice of what a Flutter interview actually tests — from
          language fundamentals through the parts of the framework that only come up once you've shipped
          something real. Click through to a category to see every question in it, or read the one-line
          summary under each card to gauge where you're weakest before you start.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {INTERVIEW_CATEGORIES.map((cat) => {
            const count = allQuestions.filter((q) => q.category === cat.name).length;
            return (
              <Link
                key={cat.slug}
                href={`/flutter-interview-questions/${cat.slug}`}
                className="group flex flex-col gap-2 p-5 rounded-xl border border-border bg-bg-card hover:border-accent/40 hover:bg-bg-elevated transition-all duration-200"
              >
                <cat.icon className="w-6 h-6 text-accent" strokeWidth={1.75} />
                <h3 className="font-semibold text-ink group-hover:text-accent transition-colors text-sm">{cat.name}</h3>
                <p className="text-xs text-ink-faint">{count} questions</p>
                {CATEGORY_BLURBS[cat.slug] && (
                  <p className="text-xs text-ink-muted leading-relaxed mt-1">{CATEGORY_BLURBS[cat.slug]}</p>
                )}
              </Link>
            );
          })}
        </div>

        {tags.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            <span className="text-xs text-ink-faint self-center">Browse by topic:</span>
            {tags.map((tag) => (
              <Link
                key={tag}
                href={`/flutter-interview-questions/${tag}`}
                className="text-xs px-3 py-1 rounded-full border border-border bg-bg-elevated text-ink-muted hover:text-accent hover:border-accent/40 transition-colors"
              >
                {tag}
              </Link>
            ))}
          </div>
        )}
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
        <AdSlot type="banner" />
      </div>

      {/* ── FEATURED QUESTIONS ───────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full py-10">
        <h2 className="text-lg font-semibold text-ink mb-4">Featured Questions</h2>
        <p className="text-sm text-ink-muted max-w-3xl mb-8">
          These eight are the ones that come up most often in practice — not because they're the
          hardest, but because they separate candidates who've memorized Flutter's API from candidates
          who understand why it's built the way it is. If you only have time to prepare for a handful of
          questions, start here, then branch into whichever category above matches the role you're
          interviewing for.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {featured.map((q) => (
            <QuestionCard key={q.slug} question={q} />
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
        <AdSlot type="in-article" />
      </div>

      {/* ── ECOSYSTEM INTEGRATION ────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full py-10">
        <div className="p-8 rounded-2xl border border-border bg-bg-card text-center">
          <h2 className="text-xl font-bold text-ink mb-2">Learn → Practice → Build → Ship</h2>
          <p className="text-sm text-ink-muted mb-6 max-w-xl mx-auto">
            Pair these questions with hands-on tools and in-depth articles to actually retain what you
            study. Reading an explanation isn't the same as using the pattern — the tools and snippets
            below let you try it, and the articles go deeper than a short-answer card has room for.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button href="/tools" variant="secondary" size="md">Practice with tools</Button>
            <Button href="/blog" variant="secondary" size="md">Read in-depth articles</Button>
            <Button href="/snippets" variant="secondary" size="md">Browse code snippets</Button>
          </div>
        </div>
      </section>

      {/* ── NEWSLETTER ───────────────────────────────────────────── */}
      <section className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 w-full py-16 text-center">
        <h2 className="text-2xl font-bold text-ink mb-3">Get weekly Flutter interview questions</h2>
        <p className="text-ink-muted mb-6">
          Get weekly Flutter interview questions and developer resources. No spam.
        </p>
        <NewsletterForm />
      </section>
    </div>
  );
}
