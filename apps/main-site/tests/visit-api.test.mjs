import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { visitApi } from "../src/lib/visit-api.ts";

function setup() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(`
    create table page_views (id text primary key, page_type text, page_slug text, page_title text, views integer, last_viewed_at text, unique(page_type, page_slug));
    create table articles (slug text, views integer, updated_at text);
    insert into articles values ('a', 5, '2026-01-01');
    create table site_settings (key text, value text);
    create table comments (id text, article_slug text, author_name text, author_email text, content text, approved integer, created_at text);
    insert into comments values ('1', 'a', 'Ann', 'ann@example.com', 'hi', 1, '2026-01-01'), ('2', 'a', 'Bob', null, 'wait', 0, '2026-01-02');`);
  const statement = (sql, params = []) => ({
    bind: (...values) => statement(sql, values),
    all: async () => ({ results: sqlite.prepare(sql).all(...params) }),
    first: async () => sqlite.prepare(sql).get(...params) ?? null,
    run: async () => sqlite.prepare(sql).run(...params),
  });
  const db = { prepare: (sql) => statement(sql), batch: async (list) => Promise.all(list.map((s) => s.run())) };
  return { db, get: (sql) => sqlite.prepare(sql).get(), exec: (sql) => sqlite.exec(sql) };
}
const post = (path, body) => new Request(`https://s.dev${path}`, { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) });
const get = (path) => new Request(`https://s.dev${path}`);

test("a tracked page is counted once per call and keeps its title", async () => {
  const { db, get: row } = setup();
  await visitApi(post("/api/track", { type: "tool", slug: "json", title: "JSON" }), db);
  const res = await visitApi(post("/api/track", { type: "tool", slug: "json" }), db);
  assert.deepEqual(await res.json(), { ok: true });
  const { views, page_title } = row("select * from page_views");
  assert.deepEqual([views, page_title], [2, "JSON"]);
});

test("an article view raises both counters and not the edit date", async () => {
  const { db, get: row } = setup();
  await visitApi(post("/api/views", { slug: "a" }), db);
  assert.deepEqual({ ...row("select * from articles") }, { slug: "a", views: 6, updated_at: "2026-01-01" });
  assert.equal(row("select views from page_views where page_type = 'article'").views, 1);
});

test("bad tracking requests are refused and store nothing", async () => {
  const { db, get: row } = setup();
  for (const [path, body] of [["/api/track", { slug: "x" }], ["/api/track", { type: "junk", slug: "x" }], ["/api/track", { type: "page", slug: "x".repeat(201) }], ["/api/track", "{"], ["/api/track", "null"], ["/api/views", {}], ["/api/views", { slug: 5 }]]) {
    assert.equal((await visitApi(post(path, body), db)).status, 400, JSON.stringify(body).slice(0, 40));
  }
  assert.equal(row("select count(*) n from page_views").n, 0);
});

test("only approved comments are returned, without the email", async () => {
  const { db } = setup();
  const res = await visitApi(get("/api/comments?slug=a"), db);
  assert.equal(res.headers.get("x-has-more"), "false");
  assert.deepEqual(await res.json(), { comments: [{ id: "1", author_name: "Ann", content: "hi", created_at: "2026-01-01" }] });
  assert.equal((await visitApi(get("/api/comments"), db)).status, 400);
});

test("comments come in pages of 50", async () => {
  const { db, exec } = setup();
  for (let i = 0; i < 60; i++) exec(`insert into comments values ('n${i}', 'b', 'N', null, 'c', 1, '2026-01-01')`);
  const first = await visitApi(get("/api/comments?slug=b"), db);
  assert.equal(first.headers.get("x-has-more"), "true");
  assert.equal((await first.json()).comments.length, 50);
  assert.equal((await (await visitApi(get("/api/comments?slug=b&page=2"), db)).json()).comments.length, 10);
});

test("the banner is returned only when enabled with a safe link", async () => {
  const { db, exec } = setup();
  const read = async () => (await visitApi(get("/api/announcement-banner"), db)).json();
  assert.equal(await read(), null);
  const set = (v) => exec(`delete from site_settings; insert into site_settings values ('announcement_banner', '${JSON.stringify(v)}')`);
  const on = { enabled: true, text: "New", url: "/blog/a" };
  set(on); assert.deepEqual(await read(), on);
  for (const bad of [{ ...on, enabled: false }, { ...on, text: " " }, { ...on, url: "javascript:alert(1)" }, { ...on, url: "//evil.dev" }]) { set(bad); assert.equal(await read(), null); }
});

test("everything else is left to the site", async () => {
  const { db } = setup();
  for (const req of [get("/"), get("/api/track"), post("/api/comments", {}), post("/api/contact", {})]) assert.equal(await visitApi(req, db), null);
});
