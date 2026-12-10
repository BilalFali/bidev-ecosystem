import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";

interface AnnouncementSettings {
  enabled: boolean;
  text: string;
  url: string;
}

function isSafeUrl(value: string) {
  if (!value || value !== value.trim() || /[\u0000-\u001f\u007f\\]/.test(value)) {
    return false;
  }
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) {
    return true;
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export async function GET() {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json(null, { status: 200 });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("site_settings")
    .select("value")
    .eq("key", "announcement_banner")
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json(null, { headers: { "Cache-Control": "public, max-age=60" } });
  }

  try {
    const settings = JSON.parse(data.value) as AnnouncementSettings;
    if (
      typeof settings.enabled !== "boolean" ||
      typeof settings.text !== "string" ||
      typeof settings.url !== "string" ||
      !settings.enabled ||
      !settings.text.trim() ||
      !isSafeUrl(settings.url)
    ) {
      return NextResponse.json(null, { headers: { "Cache-Control": "public, max-age=60" } });
    }

    return NextResponse.json(settings, { headers: { "Cache-Control": "public, max-age=60" } });
  } catch {
    return NextResponse.json(null, { headers: { "Cache-Control": "public, max-age=60" } });
  }
}
