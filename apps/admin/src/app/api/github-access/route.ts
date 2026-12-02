import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getPage, getPageRange, pageResponse } from "@/lib/pagination";

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const page = getPage(req.nextUrl.searchParams);
  const { data, error } = await supabase
    .from("github_access_requests")
    .select("*")
    .order("created_at", { ascending: false })
    .order("id")
    .range(...getPageRange(page));

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return pageResponse(data ?? [], page);
}
