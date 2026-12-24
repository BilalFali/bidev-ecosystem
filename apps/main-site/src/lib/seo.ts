import type { Metadata } from "next";
import type { Post } from "@bidev/shared";
import { shareImage } from "./image-loader";

const SITE_URL  = "https://www.bidev.dev";
const SITE_NAME = "BiDev";
const AUTHOR    = "Bilal Fali";

function truncateDesc(text: string, max = 155): string {
  if (!text || text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  // Cut at the last word boundary so the snippet never ends mid-word
  // (e.g. "...real Dart cod…" instead of "...real Dart code…").
  const lastSpace = cut.lastIndexOf(" ");
  const safeCut = lastSpace > 0 ? cut.slice(0, lastSpace) : cut;
  return safeCut.replace(/[,.:;!?\s]+$/, "") + "…";
}

function normalizeArticleText(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .replace(/\uFFFD/g, "–")
    .replace(/\s*–\s*/g, " – ")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

export function postMetadata(post: Post & { seoTitle?: string; seoDescription?: string }): Metadata {
  const image       = post.image ? shareImage(post.image, SITE_URL) : { url: `${SITE_URL}/og.png`, width: 1200, height: 630 };
  // seo_title/seo_description are a dedicated, curated-for-search field —
  // prefer them over the display title/summary when set.
  const title       = normalizeArticleText(post.seoTitle || post.title);
  const description = truncateDesc(normalizeArticleText(post.seoDescription || post.summary));
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/blog/${post.slug}` },
    keywords: post.tags,
    authors: [{ name: post.author ?? AUTHOR, url: `${SITE_URL}/about` }],
    openGraph: {
      type: "article",
      url: `${SITE_URL}/blog/${post.slug}`,
      title,
      description,
      publishedTime: post.publishedAt,
      modifiedTime:  post.updatedAt ?? post.publishedAt,
      authors: [post.author ?? AUTHOR],
      tags: post.tags,
      siteName: SITE_NAME,
      images: [{ ...image, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image.url],
      creator: "@bidev97",
      site: "@bidev97",
    },
  };
}

export function pageMetadata(opts: {
  title: string;
  description: string;
  path: string;
  image?: string;
  /** Set true for filtered/near-duplicate views (a tag filter, a search
   *  query) that shouldn't compete with the canonical unfiltered page for
   *  indexing. */
  noindex?: boolean;
}): Metadata {
  const url         = `${SITE_URL}${opts.path}`;
  const image       = opts.image ?? `${SITE_URL}/og.png`;
  const description = truncateDesc(opts.description);
  return {
    title: opts.title,
    description,
    alternates: { canonical: url },
    ...(opts.noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      url,
      title: opts.title,
      description,
      siteName: SITE_NAME,
      images: [{ url: image, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: opts.title,
      description,
      images: [image],
      creator: "@bidev97",
      site: "@bidev97",
    },
  };
}

export const SITE_CONFIG = { SITE_URL, SITE_NAME, AUTHOR };
