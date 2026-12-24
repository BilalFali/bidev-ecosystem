import { test } from "node:test";
import assert from "node:assert/strict";
import { ARTICLE_REDIRECTS, isRedirectedArticle } from "../src/lib/article-redirects.ts";

test("a consolidated article is reported as redirected", () => {
  assert.equal(isRedirectedArticle("riverpod-vs-bloc-2026"), true);
});

test("a normal article is not redirected", () => {
  assert.equal(isRedirectedArticle("flutter-3-50-whats-new"), false);
});

test("object-property names are not treated as redirects", () => {
  assert.equal(isRedirectedArticle("constructor"), false);
});

test("no redirect points at another redirect", () => {
  for (const target of Object.values(ARTICLE_REDIRECTS)) {
    assert.equal(isRedirectedArticle(target), false, `${target} is itself redirected`);
  }
});
