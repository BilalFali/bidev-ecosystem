import { NextRequest, NextResponse } from "next/server";

// 301 permanent redirect from old/non-canonical hosts to the canonical host.
export function proxy(req: NextRequest) {
  const host = req.headers.get("host") ?? "";

  if (host === "bidev.site" || host === "www.bidev.site" || host === "bidev.dev") {
    const url = req.nextUrl.clone();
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
