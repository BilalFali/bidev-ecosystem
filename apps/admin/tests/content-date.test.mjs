import { test } from "node:test";
import assert from "node:assert/strict";
import { isContentEdit } from "../src/lib/content-date.ts";

const saved = { title: "T", content: "<p>a</p>", excerpt: null, solutions: [{ title: "s", content: "c" }], causes: [], status: "published", featured: false, seo_title: "x" };

test("changing the text is an edit", () => {
  assert.equal(isContentEdit(saved, { content: "<p>b</p>" }), true);
  assert.equal(isContentEdit(saved, { solutions: [{ title: "s", content: "new" }] }), true);
});

test("saving without changes is not an edit", () => assert.equal(isContentEdit(saved, { ...saved }), false));

test("empty string, null and empty list all mean empty", () => {
  assert.equal(isContentEdit(saved, { excerpt: "", causes: null }), false);
});

test("settings readers do not see are not an edit", () => {
  assert.equal(isContentEdit(saved, { ...saved, status: "draft", featured: true, seo_title: "y" }), false);
});
