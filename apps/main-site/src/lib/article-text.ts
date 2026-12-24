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

function tidy(text: string): string {
  return text
    .replace(/\uFFFD/g, "–")
    .replace(/\s*–\s*/g, " – ")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+\n/g, "\n");
}
