import { NextResponse } from "next/server";
import { getFeaturedTroubleshooting } from "@/lib/troubleshooting";

export async function GET() {
  const problemGuides = await getFeaturedTroubleshooting(4);
  return NextResponse.json(
    { problemGuides },
    { headers: { "Cache-Control": "public, max-age=60" } },
  );
}
