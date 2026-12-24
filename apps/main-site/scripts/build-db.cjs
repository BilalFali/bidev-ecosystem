// Gives `next build` read-only access to the published content.
//
// The D1 binding does not exist during a build, so src/lib/supabase.ts falls
// back to globalThis.DB. build-with-content.mjs copies the content tables from
// D1 into a local SQLite file and preloads this module (NODE_OPTIONS=--require)
// in every build process, which defines globalThis.DB on top of that file.
const { existsSync } = require("node:fs");

const q = (name) => `"${name.replace(/"/g, '""')}"`;

/** tables: { name: rows[] | { columns, rows } } */
function writeSnapshot(file, tables) {
  const { DatabaseSync } = require("node:sqlite");
  const db = new DatabaseSync(file);
  try {
    for (const [name, table] of Object.entries(tables)) {
      const rows = Array.isArray(table) ? table : table.rows;
      const columns = Array.isArray(table) ? Object.keys(rows[0] ?? {}) : table.columns;
      // No column types: SQLite then keeps each value exactly as it was exported.
      db.exec(`CREATE TABLE ${q(name)} (${columns.map(q).join(", ")})`);
      const insert = db.prepare(`INSERT INTO ${q(name)} VALUES (${columns.map(() => "?").join(", ")})`);
      for (const row of rows) insert.run(...columns.map((c) => row[c] ?? null));
    }
  } finally {
    db.close();
  }
}

function openSnapshot(file) {
  const { DatabaseSync } = require("node:sqlite");
  const db = new DatabaseSync(file, { readOnly: true });
  const statement = (sql, params = []) => ({
    bind: (...values) => statement(sql, values),
    all: async () => ({ results: db.prepare(sql).all(...params) }),
    first: async () => db.prepare(sql).get(...params) ?? null,
    run: async () => db.prepare(sql).run(...params),
  });
  return { prepare: (sql) => statement(sql), close: () => db.close() };
}

const file = process.env.BIDEV_BUILD_DB;
if (file && existsSync(file)) {
  let db;
  Object.defineProperty(globalThis, "DB", { configurable: true, get: () => (db ??= openSnapshot(file)) });
}

module.exports = { writeSnapshot, openSnapshot };
