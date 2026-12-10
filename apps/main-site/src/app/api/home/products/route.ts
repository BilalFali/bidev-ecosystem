import { NextResponse } from "next/server";
import { getAllProducts } from "@/lib/products";

export async function GET() {
  const all = await getAllProducts();
  return NextResponse.json(
    { products: all.slice(0, 2) },
    { headers: { "Cache-Control": "public, max-age=60" } },
  );
}
