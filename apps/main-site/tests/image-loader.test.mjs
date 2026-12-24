import { test } from "node:test";
import assert from "node:assert/strict";
import { createLoader, shareImage, currentMediaUrl, optimizeHtmlImages } from "../src/lib/image-loader.ts";

const loader = createLoader({ "cover-a.png": [1536, 1024], "small.jpg": [500, 300] });
const R2 = "https://pub-x.r2.dev/covers/";

test("picks the smallest generated width that covers the requested one", () => {
  assert.equal(loader({ src: `${R2}cover-a.png`, width: 256 }), "/_img/cover-a-384.webp");
  assert.equal(loader({ src: `${R2}cover-a.png`, width: 640 }), "/_img/cover-a-640.webp");
});

test("requests above the largest generated width get the largest one", () => {
  assert.equal(loader({ src: `${R2}cover-a.png`, width: 3840 }), "/_img/cover-a-1200.webp");
});

test("never points at a width larger than the original, which is not generated", () => {
  assert.equal(loader({ src: `${R2}small.jpg`, width: 1200 }), "/_img/small-500.webp");
});

test("an image uploaded after the build is served from its original URL", () => {
  assert.equal(loader({ src: `${R2}new.png`, width: 640 }), `${R2}new.png`);
});

test("names inherited from Object are not mistaken for known images", () => {
  assert.equal(loader({ src: `${R2}constructor`, width: 640 }), `${R2}constructor`);
});

const optimize = (html) => optimizeHtmlImages(html, { "cover-a.png": [1536, 1024] });

test("article images get the resized files, dimensions and lazy loading", () => {
  const out = optimize(`<p>x</p><img class="rounded" src="${R2}cover-a.png" alt="A > B">`);
  assert.match(out, /^<p>x<\/p><img class="rounded" /);
  assert.match(out, / src="\/_img\/cover-a-828\.webp"/);
  assert.match(out, /cover-a-384\.webp 384w.*cover-a-1200\.webp 1200w/);
  assert.match(out, / width="1536" height="1024" loading="lazy"/);
  assert.match(out, / alt="A > B"/);
  assert.equal(out.match(/ src=/g).length, 1);
});

test("article images unknown to the build keep their URL", () => {
  assert.match(optimize(`<img src="${R2}new.png" alt="n">`), /src="https:\/\/pub-x\.r2\.dev\/covers\/new\.png"/);
});

test("images whose file never existed are removed from the article", () => {
  assert.equal(optimize('<p>a</p><img src="placeholder-hero.png" alt="Hero"><p>b</p>'), "<p>a</p><p>b</p>");
});

test("code samples that show an <img> tag are left alone", () => {
  const html = '<pre><code>&lt;img src="placeholder.png"&gt;</code></pre>';
  assert.equal(optimize(html), html);
});

test("images still pointing at the retired Supabase storage are read from R2", () => {
  const old = "https://eughckiefhkiearcrbwt.supabase.co/storage/v1/object/public/media/1-a.png";
  assert.equal(currentMediaUrl(old), "https://pub-eace516bff534771a23c8153d5db32e0.r2.dev/media/1-a.png");
  assert.match(optimize(`<img src="${old}" alt="n">`), /src="https:\/\/pub-eace[^"]*\/media\/1-a\.png"/);
  assert.equal(currentMediaUrl(`${R2}cover-a.png`), `${R2}cover-a.png`);
});

test("share images use the resized file with its real dimensions", () => {
  const images = { "cover-a.png": [1536, 1024] };
  assert.deepEqual(shareImage(`${R2}cover-a.png`, "https://s.dev", images), { url: "https://s.dev/_img/cover-a-1200.webp", width: 1200, height: 800 });
  assert.deepEqual(shareImage(`${R2}new.png`, "https://s.dev", images), { url: `${R2}new.png` });
});
