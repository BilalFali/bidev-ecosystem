import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSitemap } from "../src/lib/sitemap-entries.ts";

const BASE = "https://www.bidev.dev";
const data = (over = {}) => ({
  articles: [], questionSlugs: [], snippetSlugs: [], toolPaths: [], learnSlugs: [], products: [], jobs: [], ...over,
});
const article = (slug, over = {}) => ({ slug, publishedAt: "2026-05-20T00:00:00.000Z", isTroubleshooting: false, ...over });
const urls = (d) => buildSitemap(d).map((e) => e.url);
const find = (d, path) => buildSitemap(d).find((e) => e.url === BASE + path);

test("blog articles are listed under /blog", () => {
  assert.ok(urls(data({ articles: [article("a")] })).includes(`${BASE}/blog/a`));
});

test("troubleshooting guides are listed under /blog, where they are served", () => {
  const d = data({ articles: [article("fix", { isTroubleshooting: true, troubleshootingCategorySlug: "ios" })] });
  assert.ok(urls(d).includes(`${BASE}/blog/fix`));
});

test("article lastModified is the publish date until the article is edited", () => {
  assert.equal(find(data({ articles: [article("a")] }), "/blog/a").lastModified, "2026-05-20T00:00:00.000Z");
});

test("article lastModified is the edit date once there is one", () => {
  const d = data({ articles: [article("a", { updatedAt: "2026-12-24T00:00:00.000Z" })] });
  assert.equal(find(d, "/blog/a").lastModified, "2026-12-24T00:00:00.000Z");
});

test("pages without a known edit date carry no lastModified", () => {
  const d = data({ toolPaths: [{ path: "/tools/x" }], questionSlugs: ["q"], snippetSlugs: ["s"] });
  for (const path of ["", "/blog", "/tools/x", "/flutter-interview-questions/q", "/snippets/s"]) {
    assert.equal(find(d, path).lastModified, undefined, path || "/");
  }
});

test("every interview question is listed", () => {
  const got = urls(data({ questionSlugs: ["q1", "q2", "q3"] }));
  for (const q of ["q1", "q2", "q3"]) assert.ok(got.includes(`${BASE}/flutter-interview-questions/${q}`));
});

test("troubleshooting categories are listed only when they have a guide", () => {
  const d = data({ articles: [article("fix", { isTroubleshooting: true, troubleshootingCategorySlug: "ios" })] });
  assert.ok(urls(d).includes(`${BASE}/troubleshooting/ios`));
  assert.ok(!urls(d).includes(`${BASE}/troubleshooting/dart`));
});

test("the jobs page is left out while there are no open jobs", () => {
  assert.ok(!urls(data()).includes(`${BASE}/jobs`));
});

test("the jobs page and each job are listed when jobs are open", () => {
  const got = urls(data({ jobs: [{ slug: "dev", updated_at: "2026-12-01T00:00:00.000Z" }] }));
  assert.ok(got.includes(`${BASE}/jobs`));
  assert.ok(got.includes(`${BASE}/jobs/dev`));
});

test("no URL appears twice", () => {
  const d = data({
    articles: [
      article("a", { isTroubleshooting: true, troubleshootingCategorySlug: "ios" }),
      article("b", { isTroubleshooting: true, troubleshootingCategorySlug: "ios" }),
    ],
  });
  assert.equal(new Set(urls(d)).size, urls(d).length);
});
