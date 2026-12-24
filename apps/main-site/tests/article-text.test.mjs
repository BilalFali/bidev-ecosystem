import { test } from "node:test";
import assert from "node:assert/strict";
import { lastEdited, normalizeArticleText, normalizeArticleHtml } from "../src/lib/article-text.ts";

test("indentation and blank lines inside code blocks are kept", () => {
  const code = '<pre><code class="language-dart">class A {\n  final int x;\n\n    void b() {}\n}</code></pre>';
  assert.equal(normalizeArticleHtml(`<p>a</p>${code}<p>b</p>`), `<p>a</p>${code}<p>b</p>`);
});

test("dashes and spacing inside inline code are kept", () => {
  assert.equal(normalizeArticleHtml("<p>run <code>a  –b</code></p>"), "<p>run <code>a  –b</code></p>");
});

test("text around code is still tidied", () => {
  assert.equal(normalizeArticleHtml("<p>fast–simple   text</p><pre>  x</pre><p>c   d</p>"), "<p>fast – simple text</p><pre>  x</pre><p>c d</p>");
});

test("a space between text and inline code survives", () => {
  assert.equal(normalizeArticleHtml("<p>use <code>x</code> now</p>"), "<p>use <code>x</code> now</p>");
});

test("plain fields are trimmed and tidied", () => {
  assert.equal(normalizeArticleText("  a  b "), "a b");
  assert.equal(normalizeArticleHtml(null), "");
});

test("an article is never shown as updated before it was published", () => {
  assert.equal(lastEdited("2026-05-20T00:00:00Z", "2026-05-01T00:00:00Z"), "2026-05-20T00:00:00Z");
  assert.equal(lastEdited("2026-05-20T00:00:00Z", "2026-06-01T00:00:00Z"), "2026-06-01T00:00:00Z");
});
