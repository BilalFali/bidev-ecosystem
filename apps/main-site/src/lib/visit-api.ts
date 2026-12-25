// The small requests that run on every visit. worker.ts answers them before
// Next.js starts, because starting it costs far more CPU than the work itself.
// Keep this file free of imports from Next.js; the API routes reuse it in dev.

interface Statement {
  bind(...values: unknown[]): Statement;
  all<T>(): Promise<{ results?: T[] }>;
  first<T>(): Promise<T | null>;
}

export interface VisitDb {
  prepare(sql: string): Statement;
  batch(statements: Statement[]): Promise<unknown>;
}

const PAGE_TYPES = ["article", "product", "tool", "snippet", "page"];
const COMMENTS_PER_PAGE = 50;

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "X-Content-Type-Options": "nosniff", ...headers },
  });

const isSlug = (value: unknown): value is string => typeof value === "string" && value.length > 0 && value.length <= 200;

async function readBody(request: Request): Promise<Record<string, unknown>> {
  try {
    return (await request.json()) ?? {};
  } catch {
    return {};
  }
}

const countPageView = (db: VisitDb, type: string, slug: string, title: string) =>
  db.prepare(
    `INSERT INTO page_views (id, page_type, page_slug, page_title, views, last_viewed_at)
     VALUES (?, ?, ?, ?, 1, ?)
     ON CONFLICT(page_type, page_slug) DO UPDATE SET
       views = views + 1,
       last_viewed_at = excluded.last_viewed_at,
       page_title = CASE WHEN excluded.page_title <> '' THEN excluded.page_title ELSE page_views.page_title END`,
  ).bind(crypto.randomUUID(), type, slug, title, new Date().toISOString());

async function track(request: Request, db: VisitDb) {
  const { type, slug, title } = await readBody(request);
  if (typeof type !== "string" || !PAGE_TYPES.includes(type) || !isSlug(slug)) return json({ ok: false }, 400);
  await db.batch([countPageView(db, type, slug, typeof title === "string" ? title.slice(0, 300) : "")]);
  return json({ ok: true });
}

async function articleView(request: Request, db: VisitDb) {
  const { slug } = await readBody(request);
  if (!isSlug(slug)) return json({ ok: false }, 400);
  await db.batch([
    // updated_at is the date of the last edit: a view must not change it.
    db.prepare("UPDATE articles SET views = views + 1 WHERE slug = ?").bind(slug),
    countPageView(db, "article", slug, ""),
  ]);
  return json({ ok: true });
}

async function comments(url: URL, db: VisitDb) {
  const slug = url.searchParams.get("slug");
  if (!slug) return json({ ok: false, error: "slug required" }, 400);
  const wanted = Number(url.searchParams.get("page"));
  const page = Number.isSafeInteger(wanted) && wanted > 0 ? wanted : 1;
  // One extra row tells whether there is another page.
  const { results = [] } = await db.prepare(
    `SELECT id, author_name, content, created_at FROM comments
     WHERE article_slug = ? AND approved = 1 ORDER BY created_at DESC, id LIMIT ? OFFSET ?`,
  ).bind(slug, COMMENTS_PER_PAGE + 1, (page - 1) * COMMENTS_PER_PAGE).all();
  return json({ comments: results.slice(0, COMMENTS_PER_PAGE) }, 200, {
    "Cache-Control": "s-maxage=60, stale-while-revalidate=120",
    "X-Has-More": String(results.length > COMMENTS_PER_PAGE),
    "X-Current-Page": String(page),
  });
}

function isSafeUrl(value: string) {
  if (!value || value !== value.trim() || /[\u0000-\u001f\u007f\\]/.test(value)) return false;
  if (value.startsWith("/")) return !value.startsWith("//");
  try {
    return ["https:", "http:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

async function banner(db: VisitDb) {
  const row = await db.prepare("SELECT value FROM site_settings WHERE key = ?").bind("announcement_banner").first<{ value: string }>();
  let settings: { enabled?: unknown; text?: unknown; url?: unknown } | null = null;
  try {
    settings = JSON.parse(row?.value ?? "null");
  } catch {}
  const show = settings?.enabled === true && typeof settings.text === "string" && settings.text.trim() !== "" &&
    typeof settings.url === "string" && isSafeUrl(settings.url);
  return json(show ? settings : null, 200, { "Cache-Control": "public, max-age=60" });
}

/** Answers a per-visit request, or returns null when the site should handle it. */
export async function visitApi(request: Request, db: VisitDb | undefined): Promise<Response | null> {
  const url = new URL(request.url);
  if (!url.pathname.startsWith("/api/")) return null;
  const handlers: Record<string, (request: Request, db: VisitDb) => Promise<Response>> = {
    "POST /api/track": track,
    "POST /api/views": articleView,
    "GET /api/comments": (_: Request, d: VisitDb) => comments(url, d),
    "GET /api/announcement-banner": (_: Request, d: VisitDb) => banner(d),
  };
  const handler = handlers[`${request.method} ${url.pathname}`];
  if (!handler) return null;
  if (!db) return json({ ok: false }, 503);
  try {
    return await handler(request, db);
  } catch (error) {
    console.error(url.pathname, error);
    return json({ ok: false }, 500);
  }
}
