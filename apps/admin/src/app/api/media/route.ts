import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getD1 } from "@/lib/d1";
import { ADMIN_PAGE_SIZE, getPage, getPageRange } from "@/lib/pagination";

export async function GET(req: NextRequest) {
  const auth = await createClient();
  const { data: { user }, error } = await auth.auth.getUser();
  if (error || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getD1("DB");
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  const page = getPage(req.nextUrl.searchParams);
  const result = await db.from("media").select("*")
    .order("created_at", { ascending: false }).order("id")
    .range(...getPageRange(page));
  if (result.error) return NextResponse.json({ error: "Failed to load media" }, { status: 500 });
  const rows = result.data ?? [];
  return NextResponse.json({ files: rows.slice(0, ADMIN_PAGE_SIZE) }, {
    headers: {
      "X-Has-More": String(rows.length > ADMIN_PAGE_SIZE),
      "X-Current-Page": String(page),
    },
  });
}
