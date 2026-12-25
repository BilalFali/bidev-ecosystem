// Run after build-with-content.mjs. Fails if a content page was built without
// the database (empty) or was left to be rendered on each visit, which exceeds
// the Worker's CPU limit.
import { readFileSync } from "node:fs";

const app = new URL("../.next/server/app/", import.meta.url);
const { routes } = JSON.parse(readFileSync(new URL("../.next/prerender-manifest.json", import.meta.url), "utf8"));
const paths = Object.keys(routes);
const under = (prefix) => paths.filter((p) => p.startsWith(prefix)).length;
const errors = [];

for (const page of ["/", "/blog", "/jobs", "/topics", "/troubleshooting", "/flutter", "/ai-tools", "/search", "/products",
  "/flutter-interview-questions", "/sitemap.xml", "/feed.xml"]) {
  if (!paths.includes(page)) errors.push(`${page} is not prerendered`);
}
for (const [prefix, min] of [["/blog/", 20], ["/flutter-interview-questions/", 50], ["/learn/", 5], ["/troubleshooting/", 5]]) {
  if (under(prefix) < min) errors.push(`only ${under(prefix)} pages prerendered under ${prefix}`);
}

const links = (file) => new Set(readFileSync(new URL(file, app), "utf8").match(/\/blog\/[a-z0-9-]+/g) ?? []).size;
for (const [file, min] of [["index.html", 6], ["blog.html", 20], ["sitemap.xml.body", 20], ["feed.xml.body", 20], ["topics.html", 20], ["flutter.html", 5], ["troubleshooting.html", 1]]) {
  if (links(file) < min) errors.push(`${file} links to only ${links(file)} articles`);
}

if (errors.length) {
  console.error(`FAIL  ${errors.join("\nFAIL  ")}`);
  process.exit(1);
}
console.log(`OK  ${paths.length} routes prerendered with content`);
