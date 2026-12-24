/**
 * Articles consolidated into a stronger one: old slug -> surviving slug.
 * next.config.ts turns these into 301s, and article lists, the feed and the
 * sitemap leave the old slugs out so nothing links to a URL that redirects.
 */
export const ARTICLE_REDIRECTS: Readonly<Record<string, string>> = {
  // Redundant, narrower subset of the Provider/Riverpod/Bloc comparison
  // (fewer views, far shorter) covering the same Riverpod-vs-Bloc ground.
  "riverpod-vs-bloc-2026": "flutter-state-management-provider-vs-riverpod-vs-bloc",
  // Near-duplicate of the troubleshooting RenderFlex article (same
  // Expanded/Flexible/Wrap fixes, same framing); the troubleshooting
  // format/structured fields serve the query better.
  "flutter-renderflex-overflow-every-real-cause": "flutter-renderflex-overflowed-by-pixels",
};

export function isRedirectedArticle(slug: string): boolean {
  return Object.hasOwn(ARTICLE_REDIRECTS, slug);
}
