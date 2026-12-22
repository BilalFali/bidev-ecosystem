import { NextRequest, NextResponse } from "next/server";

// 301 permanent redirect from any non-canonical host and/or http scheme to
// the canonical https://www.bidev.dev, in a single hop (never chain two
// redirects for one request).
export function proxy(req: NextRequest) {
  const host = req.headers.get("host") ?? "";
  // Cloudflare terminates TLS at the edge and reports the original scheme via
  // this header; req.nextUrl.protocol is unreliable since the Worker always
  // receives the request object as "https" internally regardless of what the
  // client actually used.
  const proto = req.headers.get("x-forwarded-proto") ?? "https";

  const needsHostFix = host === "bidev.site" || host === "www.bidev.site" || host === "bidev.dev";
  const needsProtoFix = proto !== "https";

  if (needsHostFix || needsProtoFix) {
    const url = req.nextUrl.clone();
    url.protocol = "https";
    url.host = "www.bidev.dev";
    url.port = "";
    return NextResponse.redirect(url, { status: 301 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:ico|png|svg|jpg|jpeg|gif|webp|woff2?|css|js)).*)",
  ],
};
