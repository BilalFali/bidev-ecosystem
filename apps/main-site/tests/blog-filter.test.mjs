import { test } from "node:test";
import assert from "node:assert/strict";
import { filterPosts } from "../src/lib/blog-filter.ts";

const posts = [
  { title: "Dio basics", summary: "HTTP", tags: ["Flutter", "api"] },
  { title: "Hive", summary: "Local storage", tags: ["flutter"] },
  { title: "Claude", summary: "AI", tags: ["ai"] },
];
const titles = (tag, q) => filterPosts(posts, tag, q).map((p) => p.title);

test("posts are filtered by topic and text, ignoring case", () => {
  assert.deepEqual(titles("", ""), ["Dio basics", "Hive", "Claude"]);
  assert.deepEqual(titles("FLUTTER", ""), ["Dio basics", "Hive"]);
  assert.deepEqual(titles("", "STORAGE"), ["Hive"]);
  assert.deepEqual(titles("ai", "dio"), []);
});
