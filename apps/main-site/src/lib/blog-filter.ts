export function filterPosts<T extends { title: string; summary: string; tags: string[] }>(posts: T[], tag: string, query: string): T[] {
  const topic = tag.toLowerCase();
  const text = query.toLowerCase();
  return posts.filter((post) =>
    (!topic || post.tags.some((t) => t.toLowerCase() === topic)) &&
    (!text || post.title.toLowerCase().includes(text) || post.summary.toLowerCase().includes(text)));
}
