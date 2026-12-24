// Images are resized to WebP at build time (scripts/build-images.mjs) and
// served as static files. An image missing from the build's list, such as a
// cover uploaded since, or any image in `next dev`, keeps its original URL.

/** Original file name -> [width, height] */
export type ImageList = Record<string, [number, number]>;

export const IMAGE_WIDTHS = [128, 384, 640, 828, 1200];

/** The widths generated for an original of this width. */
export function widthsFor(original: number): number[] {
  const smaller = IMAGE_WIDTHS.filter((w) => w < original);
  return original <= IMAGE_WIDTHS[IMAGE_WIDTHS.length - 1] ? [...smaller, original] : smaller;
}

const fileName = (src: string) => src.split("/").pop() ?? "";

export function createLoader(images: ImageList) {
  return ({ src, width }: { src: string; width: number; quality?: number }): string => {
    const name = fileName(src);
    if (!Object.hasOwn(images, name)) return src;
    const widths = widthsFor(images[name][0]);
    const chosen = widths.find((w) => w >= width) ?? widths[widths.length - 1];
    return `/_img/${name.replace(/\.[^.]+$/, "")}-${chosen}.webp`;
  };
}

const IMAGES: ImageList = JSON.parse(process.env.NEXT_PUBLIC_IMAGES || "{}");

const loader = createLoader(IMAGES);
export default loader;

const OLD_MEDIA = "https://eughckiefhkiearcrbwt.supabase.co/storage/v1/object/public/";
const MEDIA = "https://pub-eace516bff534771a23c8153d5db32e0.r2.dev/";

/** Older articles link to the retired Supabase storage; the same files now live in R2. */
export function currentMediaUrl(url: string): string {
  return url.startsWith(OLD_MEDIA) ? MEDIA + url.slice(OLD_MEDIA.length) : url;
}

/** Applies the resized files to the <img> tags of an article's HTML body. */
export function optimizeHtmlImages(html: string, images: ImageList = IMAGES): string {
  const resize = createLoader(images);
  return html.replace(/<img\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi, (tag) => {
    const src = /\ssrc=(?:"([^"]*)"|'([^']*)')/i.exec(tag);
    const url = currentMediaUrl(src?.[1] ?? src?.[2] ?? "");
    // Some articles contain bare "placeholder-....png" names with no file behind them.
    if (!/^(https?:\/)?\//.test(url)) return "";
    const name = fileName(url);
    if (!Object.hasOwn(images, name)) return tag.replace(/\ssrc=(?:"[^"]*"|'[^']*')/i, () => ` src="${url}"`);
    const [width, height] = images[name];
    const srcSet = widthsFor(width).map((w) => `${resize({ src: url, width: w })} ${w}w`).join(", ");
    return tag
      .replace(/\s(?:srcset|sizes|width|height|loading)=(?:"[^"]*"|'[^']*')/gi, "")
      .replace(/\ssrc=(?:"[^"]*"|'[^']*')/i, () =>
        ` src="${resize({ src: url, width: 828 })}" srcset="${srcSet}" sizes="(max-width: 840px) 100vw, 840px" width="${width}" height="${height}" loading="lazy"`);
  });
}

/** The image social networks show for a shared page; originals are often over 1.5 MB. */
export function shareImage(src: string, siteUrl: string, images: ImageList = IMAGES): { url: string; width?: number; height?: number } {
  const name = fileName(src);
  if (!Object.hasOwn(images, name)) return { url: src };
  const [width, height] = images[name];
  const widths = widthsFor(width);
  const shown = widths[widths.length - 1];
  return { url: siteUrl + createLoader(images)({ src, width: shown }), width: shown, height: Math.round((height * shown) / width) };
}
