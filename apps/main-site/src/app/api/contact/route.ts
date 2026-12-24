import { NextRequest, NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";
import { isRateLimited, parseContactMessage } from "@/lib/contact";

const MAX_PER_HOUR = 20;
const MAX_PER_SENDER_PER_HOUR = 3;

const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("Invalid request.", 400);
  }

  // Hidden field that only bots fill in: pretend it worked and store nothing.
  if ((body as { website?: unknown } | null)?.website) return NextResponse.json({ ok: true });

  const parsed = parseContactMessage(body);
  if (!parsed.ok) return fail(parsed.error, 400);

  const db = getSupabaseClient();
  if (!db) return fail("Could not send your message. Please email me instead.", 503);

  const { data: recent, error: readError } = await db
    .from("contact_messages")
    .select("email,created_at")
    .order("created_at", { ascending: false })
    .limit(MAX_PER_HOUR);
  if (!readError) {
    const times = recent.map((row) => String(row.created_at));
    const fromSender = recent.filter((row) => row.email === parsed.value.email).map((row) => String(row.created_at));
    if (isRateLimited(times, MAX_PER_HOUR) || isRateLimited(fromSender, MAX_PER_SENDER_PER_HOUR)) {
      return fail("Too many messages right now. Please try again later or email me instead.", 429);
    }
  }

  const { error } = await db.from("contact_messages").insert({ ...parsed.value, created_at: new Date().toISOString() });
  if (error) {
    console.error("contact insert error:", error);
    return fail("Could not send your message. Please email me instead.", 500);
  }
  return NextResponse.json({ ok: true });
}
