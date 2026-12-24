import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { writeSnapshot, openSnapshot } from "../scripts/build-db.cjs";

function withSnapshot(tables, fn) {
  const dir = mkdtempSync(join(tmpdir(), "build-db-"));
  const file = join(dir, "snap.sqlite");
  writeSnapshot(file, tables);
  const db = openSnapshot(file);
  return Promise.resolve(fn(db)).finally(() => { db.close(); rmSync(dir, { recursive: true }); });
}

const articles = [
  { id: "1", slug: "a", featured: 1, cover: null },
  { id: "2", slug: "b", featured: 0, cover: "x.png" },
];

test("answers D1-style prepare/bind/all queries with the snapshot rows", () =>
  withSnapshot({ articles }, async (db) => {
    const { results } = await db.prepare('SELECT * FROM "articles" WHERE "slug" = ?').bind("b").all();
    assert.deepEqual(results.map((r) => ({ ...r })), [articles[1]]);
  }));

test("keeps numbers and nulls so ordering and booleans behave as in D1", () =>
  withSnapshot({ articles }, async (db) => {
    const row = await db.prepare("SELECT featured, cover FROM articles WHERE slug = ?").bind("a").first();
    assert.deepEqual({ ...row }, { featured: 1, cover: null });
  }));

test("a table with no rows can still be queried by its columns", () =>
  withSnapshot({ jobs: { columns: ["id", "status"], rows: [] } }, async (db) => {
    const { results } = await db.prepare("SELECT id FROM jobs WHERE status = ?").bind("published").all();
    assert.deepEqual(results, []);
  }));

test("the snapshot cannot be written to during a build", () =>
  withSnapshot({ articles }, (db) =>
    assert.rejects(async () => db.prepare("DELETE FROM articles").bind().run())));
