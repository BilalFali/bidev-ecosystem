import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
}

interface D1Database {
  prepare(query: string): D1Statement;
}

declare global {
  interface CloudflareEnv {
    DB?: D1Database;
  }
}

type D1Row = Record<string, unknown>;

function parseJson(value: unknown, fallback: unknown = null): unknown {
  if (typeof value !== "string") return value ?? fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

function serializeJson(value: unknown): string | null {
  if (value === undefined) return null;
  if (typeof value === "string") return value;
  return JSON.stringify(value);
}

async function fetchByIds<T>(
  db: D1Database,
  values: string[],
  createQuery: (placeholders: string) => string
): Promise<T[]> {
  const rows: T[] = [];
  for (let index = 0; index < values.length; index += 100) {
    const batch = values.slice(index, index + 100);
    const placeholders = batch.map(() => "?").join(", ");
    const result = await db.prepare(createQuery(placeholders)).bind(...batch).all<T>();
    rows.push(...(result.results ?? []));
  }
  return rows;
}

function uuid(): string {
  return crypto.randomUUID();
}

class D1Query {
  private table: string;
  private db: D1Database;
  private columns = "*";
  private filters: string[] = [];
  private params: unknown[] = [];
  private orderBy: string[] = [];
  private limitCount?: number;
  private offsetCount = 0;
  private mode: "select" | "insert" | "upsert" | "delete" = "select";
  private payload?: D1Row | D1Row[];
  private upsertKey?: string;
  private ignoreDuplicates = false;

  constructor(db: D1Database, table: string) {
    this.db = db;
    this.table = table;
  }

  select(columns = "*") { this.columns = columns; return this; }
  from(table: string) { this.table = table; return this; }

  eq(column: string, value: unknown) {
    this.filters.push(`"${column}" = ?`);
    this.params.push(value);
    return this;
  }
  neq(column: string, value: unknown) {
    this.filters.push(`"${column}" <> ?`);
    this.params.push(value);
    return this;
  }
  in(column: string, values: unknown[]) {
    if (values.length === 0) {
      this.filters.push("0");
      return this;
    }
    this.filters.push(`"${column}" IN (${values.map(() => "?").join(", ")})`);
    this.params.push(...values);
    return this;
  }
  or(expression: string) {
    const match = expression.match(/^(\w+)\.(is\.null|gt\.[^,]+),(\w+)\.(gt\.)(.+)$/);
    if (match) {
      this.filters.push(`("${match[1]}" IS NULL OR "${match[3]}" > ?)`);
      this.params.push(match[5]);
    }
    return this;
  }
  order(column: string, options?: { ascending?: boolean }) {
    this.orderBy.push(`"${column}" ${options?.ascending === false ? "DESC" : "ASC"}`);
    return this;
  }
  limit(count: number) { this.limitCount = count; return this; }
  range(from: number, to: number) {
    if (!Number.isSafeInteger(from) || !Number.isSafeInteger(to) || from < 0 || to < from) {
      throw new RangeError("Invalid query range");
    }
    this.offsetCount = from;
    this.limitCount = to - from + 1;
    return this;
  }

  insert(payload: D1Row | D1Row[]) { this.mode = "insert"; this.payload = payload; return this; }
  upsert(payload: D1Row | D1Row[], options?: { onConflict?: string; ignoreDuplicates?: boolean }) {
    this.mode = "upsert";
    this.payload = payload;
    this.upsertKey = options?.onConflict;
    this.ignoreDuplicates = options?.ignoreDuplicates ?? false;
    return this;
  }
  delete() { this.mode = "delete"; return this; }

  private physicalTable(): string {
    if (this.table === "articles_with_relations") return "articles";
    return this.table;
  }

  private normalizeRow(row: D1Row): D1Row {
    const normalized = { ...row };
    for (const key of ["tags", "features", "whats_included", "requirements", "common_mistakes", "interview_tips", "related_slugs", "related_article_slugs", "related_tool_slugs", "symptoms", "causes", "solutions", "verification_steps", "affected_platforms", "technologies", "related_problems", "related_guides", "seo_keywords"]) {
      if (key in normalized) normalized[key] = parseJson(normalized[key], []);
    }
    for (const key of ["featured", "breaking", "approved", "active", "is_troubleshooting"]) {
      if (key in normalized) normalized[key] = Boolean(normalized[key]);
    }
    return normalized;
  }

  private async executeRelations(): Promise<D1Row[]> {
    const table = this.physicalTable();
    let columns = this.columns;
    if (this.table === "articles_with_relations" && columns !== "*") {
      const virtualColumns = new Set([
        "category_name",
        "category_slug",
        "troubleshooting_category_name",
        "troubleshooting_category_slug",
        "tags",
      ]);
      const selected = columns.split(",").map((column) => column.trim()).filter((column) => !virtualColumns.has(column));
      for (const required of ["id", "category_id", "troubleshooting_category_id"]) {
        if (!selected.includes(required)) selected.push(required);
      }
      columns = selected.join(", ");
    }
    let sql = `SELECT ${columns} FROM "${table}"`;
    if (this.filters.length) sql += ` WHERE ${this.filters.join(" AND ")}`;
    if (this.orderBy.length) sql += ` ORDER BY ${this.orderBy.join(", ")}`;
    if (this.limitCount !== undefined) sql += ` LIMIT ? OFFSET ?`;
    const params = this.limitCount !== undefined
      ? [...this.params, this.limitCount, this.offsetCount]
      : this.params;
    const result = await this.db.prepare(sql).bind(...params).all<D1Row>();
    const rows = (result.results ?? []).map((row) => this.normalizeRow(row));

    if (this.table !== "articles_with_relations" || rows.length === 0) return rows;

    const articleIds = rows.map((row) => String(row.id));
    const categoryIds = [...new Set(rows.map((row) => row.category_id).filter((id): id is string => typeof id === "string"))];
    const troubleshootingCategoryIds = [...new Set(rows
      .map((row) => row.troubleshooting_category_id)
      .filter((id): id is string => typeof id === "string"))];

    const [categories, troubleshootingCategories, tagRows] = await Promise.all([
      fetchByIds<D1Row>(this.db, categoryIds, (placeholders) =>
        `SELECT id, name, slug FROM categories WHERE id IN (${placeholders})`),
      fetchByIds<D1Row>(this.db, troubleshootingCategoryIds, (placeholders) =>
        `SELECT id, name, slug FROM troubleshooting_categories WHERE id IN (${placeholders})`),
      fetchByIds<D1Row & { article_id: string }>(this.db, articleIds, (placeholders) =>
        `SELECT at.article_id, t.id, t.name, t.slug FROM article_tags at JOIN tags t ON t.id = at.tag_id WHERE at.article_id IN (${placeholders})`),
    ]);
    const categoryById = new Map(categories.map((category) => [category.id, category]));
    const troubleshootingCategoryById = new Map(troubleshootingCategories.map((category) => [category.id, category]));
    const tagsByArticle = new Map<string, D1Row[]>();
    for (const tag of tagRows) {
      const current = tagsByArticle.get(tag.article_id) ?? [];
      current.push({ id: tag.id, name: tag.name, slug: tag.slug });
      tagsByArticle.set(tag.article_id, current);
    }

    return rows.map((article) => {
      const category = categoryById.get(article.category_id);
      const troubleshootingCategory = troubleshootingCategoryById.get(article.troubleshooting_category_id);
      return {
        ...article,
        category_name: category?.name ?? null,
        category_slug: category?.slug ?? null,
        troubleshooting_category_name: troubleshootingCategory?.name ?? null,
        troubleshooting_category_slug: troubleshootingCategory?.slug ?? null,
        tags: tagsByArticle.get(String(article.id)) ?? [],
      };
    });
  }

  private preparePayload(row: D1Row): D1Row {
    const out = { ...row };
    for (const key of Object.keys(out)) {
      if (Array.isArray(out[key]) || (typeof out[key] === "object" && out[key] !== null)) {
        out[key] = serializeJson(out[key]);
      }
    }
    if (!out.id && this.table !== "site_settings") out.id = uuid();
    return out;
  }

  private async executeWrite(): Promise<D1Row[]> {
    const rows = Array.isArray(this.payload) ? this.payload : [this.payload ?? {}];
    if (this.mode === "delete") {
      if (!this.filters.length) throw new Error("Refusing to delete without filters");
      await this.db.prepare(`DELETE FROM "${this.physicalTable()}"`
        + ` WHERE ${this.filters.join(" AND ")}`).bind(...this.params).run();
      return [];
    }

    const writtenRows: D1Row[] = [];
    for (const raw of rows) {
      const row = this.preparePayload(raw);
      const columns = Object.keys(row);
      const placeholders = columns.map(() => "?").join(", ");
      let sql = `INSERT ${this.ignoreDuplicates ? "OR IGNORE " : ""}INTO "${this.physicalTable()}" (${columns.map((c) => `"${c}"`).join(", ")}) VALUES (${placeholders})`;
      if (this.mode === "upsert" && this.upsertKey) {
        const conflictColumns = this.upsertKey.split(",").map((c) => c.trim()).filter(Boolean);
        const updateColumns = columns.filter((c) => !conflictColumns.includes(c));
        if (updateColumns.length) {
          sql += ` ON CONFLICT (${conflictColumns.map((c) => `"${c}"`).join(", ")}) DO UPDATE SET ${updateColumns.map((c) => `"${c}" = excluded."${c}"`).join(", ")}`;
        } else {
          sql += ` ON CONFLICT (${conflictColumns.map((c) => `"${c}"`).join(", ")}) DO NOTHING`;
        }
      }
      await this.db.prepare(sql).bind(...columns.map((c) => row[c])).run();
      writtenRows.push(row);
    }
    return writtenRows.map((row) => this.normalizeRow(row));
  }

  async maybeSingle(): Promise<{ data: D1Row | null; error: unknown | null }> {
    const rows = this.mode === "select" ? await this.executeRelations() : await this.executeWrite();
    return { data: rows[0] ?? null, error: null };
  }
  async single(): Promise<{ data: D1Row | null; error: unknown | null }> {
    const result = await this.maybeSingle();
    return result.data ? result : { data: null, error: new Error("No row found") };
  }
  then<TResult1 = { data: D1Row[]; error: unknown | null }, TResult2 = never>(
    onfulfilled?: ((value: { data: D1Row[]; error: unknown | null }) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return (async () => {
      try {
        const data = this.mode === "select" ? await this.executeRelations() : await this.executeWrite();
        return { data, error: null };
      } catch (error) {
        return { data: [], error };
      }
    })().then(onfulfilled, onrejected);
  }
}

export function getSupabaseClient() {
  let db: D1Database | undefined;
  try {
    db = getCloudflareContext({ async: false }).env.DB;
  } catch {
    try {
      db = (globalThis as unknown as { DB?: D1Database }).DB;
    } catch {
      db = undefined;
    }
  }
  if (!db) return null;

  return {
    from(table: string) {
      return new D1Query(db!, table);
    },
    async rpc(name: string, params: D1Row) {
      if (name === "upsert_page_view") {
        const now = new Date().toISOString();
        await db!.prepare(
          `INSERT INTO page_views (id, page_type, page_slug, page_title, views, last_viewed_at)
           VALUES (?, ?, ?, ?, 1, ?)
           ON CONFLICT(page_type, page_slug) DO UPDATE SET
             views = views + 1,
             last_viewed_at = excluded.last_viewed_at,
             page_title = CASE WHEN excluded.page_title <> '' THEN excluded.page_title ELSE page_views.page_title END`
        ).bind(uuid(), params.p_type, params.p_slug, params.p_title ?? "", now).run();
      }
      if (name === "increment_article_views") {
        await db!.prepare(
          // updated_at is the date of the last edit: a view must not change it.
          "UPDATE articles SET views = views + 1 WHERE slug = ?"
        ).bind(params.article_slug).run();
      }
      return { data: null, error: null };
    },
  };
}
