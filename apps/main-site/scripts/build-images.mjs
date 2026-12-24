// Resizes every content image to small WebP files in public/_img. Uploaded
// file names are unique and never reused, so existing files are kept.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { currentMediaUrl, widthsFor } from "../src/lib/image-loader.ts";

export function collectImageUrls(tables) {
  const urls = [
    ...tables.articles.rows.map((r) => r.cover_url),
    ...tables.products.rows.map((r) => r.cover_url),
    ...tables.product_images.rows.map((r) => r.url),
    ...tables.articles.rows.flatMap((r) => [...(r.content ?? "").matchAll(/<img\b[^>]*?\ssrc="(https?:[^"]+)"/gi)].map((m) => m[1])),
  ];
  return [...new Set(urls.filter(Boolean).map(currentMediaUrl))].filter((u) => !/\.(svg|gif)$/i.test(u));
}

/** Returns { fileName: [width, height] } for every image that was generated. */
export async function buildImages(root, tables) {
  const out = join(root, "public/_img");
  mkdirSync(out, { recursive: true });
  const listFile = join(root, ".wrangler/images.json");
  const known = existsSync(listFile) ? JSON.parse(readFileSync(listFile, "utf8")) : {};
  const list = {};
  const queue = ["/profile.png", ...collectImageUrls(tables)];

  async function build(url) {
    const name = url.split("/").pop();
    const base = name.replace(/\.[^.]+$/, "");
    const path = (w) => join(out, `${base}-${w}.webp`);
    const local = url.startsWith("/");
    if (!local && known[name] && widthsFor(known[name][0]).every((w) => existsSync(path(w)))) {
      list[name] = known[name];
      return;
    }
    let input;
    if (local) input = readFileSync(join(root, "public", url));
    else {
      const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      input = Buffer.from(await response.arrayBuffer());
    }
    const image = sharp(input).rotate();
    const { info } = await image.clone().raw().toBuffer({ resolveWithObject: true });
    for (const width of widthsFor(info.width)) await image.clone().resize({ width }).webp({ quality: 78 }).toFile(path(width));
    list[name] = [info.width, info.height];
  }

  await Promise.all(Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const url = queue.shift();
      // Not fatal: an image missing from the list keeps its original URL.
      try { await build(url); } catch (error) { console.warn(`WARN  image kept at original size: ${url} (${error.message})`); }
    }
  }));
  writeFileSync(listFile, JSON.stringify(list));
  return list;
}
