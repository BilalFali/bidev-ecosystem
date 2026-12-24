/** The article fields a reader sees. */
const CONTENT_FIELDS = [
  "title", "content", "excerpt", "error_message", "problem", "symptoms", "causes", "quick_fix",
  "solutions", "verification_steps", "common_mistakes", "affected_platforms", "technologies",
];

function comparable(value: unknown): string {
  if (value == null || (Array.isArray(value) && value.length === 0)) return "";
  return typeof value === "string" ? value : JSON.stringify(value);
}

/** Whether saving `next` over `saved` changes what readers see. */
export function isContentEdit(saved: Record<string, unknown>, next: Record<string, unknown>): boolean {
  return CONTENT_FIELDS.some((field) => field in next && comparable(saved[field]) !== comparable(next[field]));
}
