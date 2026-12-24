export function normalizeArticleText(value: string | null | undefined): string {
  return value ? tidy(value).trim() : "";
}

/** Tidies an article's HTML body but leaves <pre> and <code> exactly as written. */
export function normalizeArticleHtml(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .split(/(<pre\b[\s\S]*?<\/pre>|<code\b[\s\S]*?<\/code>)/i)
    .map((part, index) => (index % 2 ? part : tidy(part)))
    .join("")
    .trim();
}

/** The later of the two dates: a draft can be edited before it is published. */
export function lastEdited(publishedAt: string, updatedAt: string): string {
  return Date.parse(updatedAt) > Date.parse(publishedAt) ? updatedAt : publishedAt;
}

function tidy(text: string): string {
  return text
    .replace(/\uFFFD/g, "–")
    .replace(/\s*–\s*/g, " – ")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+\n/g, "\n");
}
