import { NextResponse } from "next/server";
import { getAllBlogArticles } from "@/lib/articles";
import { topTags } from "@/lib/topics";

export async function GET() {
  const all = await getAllBlogArticles();
  return NextResponse.json(
    { articles: all.slice(0, 6), total: all.length, topics: topTags(all, 8) },
    { headers: { "Cache-Control": "public, max-age=60" } },
  );
}
