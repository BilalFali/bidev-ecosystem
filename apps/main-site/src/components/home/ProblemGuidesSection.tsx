import { TroubleshootingCard } from "@/components/blog/TroubleshootingCard";
import { SectionHeading } from "@/components/home/SectionHeading";
import { getFeaturedTroubleshooting } from "@/lib/troubleshooting";

export async function ProblemGuidesSection() {
  const problemGuides = await getFeaturedTroubleshooting(4);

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
