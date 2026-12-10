"use client";

import { useEffect, useState } from "react";
import { TroubleshootingCard } from "@/components/blog/TroubleshootingCard";
import { SectionHeading } from "@/components/home/SectionHeading";
import type { Article } from "@/lib/articles";

export function ProblemGuidesSection() {
  const [problemGuides, setProblemGuides] = useState<Article[]>([]);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/home/problem-guides")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { problemGuides: Article[] } | null) => {
        if (!cancelled && data) setProblemGuides(data.problemGuides);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  if (problemGuides.length === 0) return null;

  return (
    <section id="solve-a-problem" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full py-10 scroll-mt-20">
      <SectionHeading
        eyebrow="fix errors"
        tone="danger"
        title="Solve a Flutter problem"
        subtitle="Stuck on an error? Find a practical fix."
        href="/troubleshooting"
        linkLabel="See all troubleshooting"
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {problemGuides.map((article) => (
          <TroubleshootingCard key={article.slug} article={article} />
        ))}
      </div>
    </section>
  );
}
