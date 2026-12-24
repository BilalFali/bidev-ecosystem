import { test } from "node:test";
import assert from "node:assert/strict";
import { singleH1 } from "../src/lib/toc.ts";

test("a repeat of the article title at the top of the body is removed", () => {
  assert.equal(singleH1("<h1><strong>My Title</strong></h1><p>a</p>", "My Title"), "<p>a</p>");
  assert.equal(singleH1("<h1>Build an App</h1><p>a</p>", "Build an App — Complete Guide"), "<p>a</p>");
});

test("other h1 headings become section headings", () => {
  assert.equal(singleH1('<p>a</p><h1 class="x"><strong>FAQ</strong></h1>', "My Title"), '<p>a</p><h2 class="x"><strong>FAQ</strong></h2>');
});

test("a body without h1 is unchanged", () => {
  const html = "<h2>One</h2><pre>&lt;h1&gt;x&lt;/h1&gt;</pre>";
  assert.equal(singleH1(html, "One"), html);
});
