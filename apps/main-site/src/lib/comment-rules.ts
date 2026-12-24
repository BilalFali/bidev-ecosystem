/** Links are the usual reason for spam, so comments that contain one wait for approval. */
export function needsReview(content: string): boolean {
  return /https?:\/\/|\bwww\.|<a\s/i.test(content);
}
