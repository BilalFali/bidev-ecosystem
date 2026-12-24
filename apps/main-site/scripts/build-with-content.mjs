// Cloudflare build with the live content baked in: copy the published content
// from D1 -> build -> check that the content pages really were prerendered.
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { buildImages } from "./build-images.mjs";

const { writeSnapshot } = createRequire(import.meta.url)("./build-db.cjs");
const root = fileURLToPath(new URL("..", import.meta.url));
const DATABASE = "bidev-main-db";
const PUBLISHED = "WHERE status = 'published'";
const TABLES = {
  articles: PUBLISHED, interview_questions: PUBLISHED, products: PUBLISHED, jobs: PUBLISHED,
  article_tags: "", tags: "", categories: "", troubleshooting_categories: "", product_images: "", product_faqs: "",
};

function run(command, { attempts = 1, ...options } = {}) {
  let result;
  // Reading D1 sometimes fails with a transient "internal error".
  for (let i = 0; i < attempts && result?.status !== 0; i++) {
    if (i) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 3000);
    result = spawnSync(command, { cwd: root, shell: true, stdio: "inherit", maxBuffer: 256 * 1024 * 1024, ...options });
  }
  if (result.status !== 0) {
    console.error(result.stdout?.toString() ?? "");
    console.error(`FAIL  ${command.slice(0, 80)}`);
    process.exit(1);
  }
  return result.stdout?.toString();
}

const names = Object.keys(TABLES);
const sql = [
  ...names.map((t) => `SELECT name FROM pragma_table_info('${t}')`),
  ...names.map((t) => `SELECT * FROM ${t} ${TABLES[t]}`.trim()),
].join("; ");
const sets = JSON.parse(run(
  `npx --no-install wrangler d1 execute ${DATABASE} --remote --json --command "${sql}"`,
  { attempts: 3, stdio: ["ignore", "pipe", "inherit"] },
)).map((set) => set.results);
const tables = Object.fromEntries(names.map((name, i) => [
  name, { columns: sets[i].map((c) => c.name), rows: sets[names.length + i] },
]));
for (const name of ["articles", "interview_questions"]) {
  if (!tables[name].rows.length) { console.error(`FAIL  D1 returned no published ${name}`); process.exit(1); }
}

mkdirSync(`${root}/.wrangler`, { recursive: true });
const file = `${root}/.wrangler/build-content.sqlite`.replaceAll("\\", "/").replace("//.wrangler", "/.wrangler");
rmSync(file, { force: true });
writeSnapshot(file, tables);
console.log("Content copied:", names.map((n) => `${n} ${tables[n].rows.length}`).join(", "));

const images = await buildImages(root, tables);
console.log("Images ready:", Object.keys(images).length);

const preload = `${root}/scripts/build-db.cjs`.replaceAll("\\", "/").replace("//scripts", "/scripts");
run("npx --no-install opennextjs-cloudflare build", {
  env: { ...process.env, BIDEV_BUILD_DB: file, NEXT_PUBLIC_IMAGES: JSON.stringify(images), NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ""} --require "${preload}"`.trim() },
});
run(`node scripts/check-prerender.mjs`);
