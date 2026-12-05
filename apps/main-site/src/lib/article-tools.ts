// A Map, not an object literal: tags like "constructor" must not hit Object.prototype.
export const TAG_TOOL_MAP: ReadonlyMap<string, string> = new Map([
  ["authentication", "jwt-decoder"],
  ["api", "json-to-dart"],
  ["dart", "dart-data-class-generator"],
  ["ui", "color-generator"],
  ["widgets", "color-generator"],
  ["flutter", "json-to-dart"],
  ["riverpod", "dart-enum-generator"],
  ["bloc", "dart-enum-generator"],
  ["getx", "dart-enum-generator"],
  ["networking", "api-diff-checker"],
  ["dio", "api-diff-checker"],
  ["security", "jwt-decoder"],
  ["localization", "arb-validator"],
  ["i18n", "arb-validator"],
  ["json", "json-formatter"],
]);

export function toolSlugForTags(tags: string[]): string | null {
  for (const tag of tags) {
    const slug = TAG_TOOL_MAP.get(tag.toLowerCase());
    if (slug) return slug;
  }
  return null;
}
