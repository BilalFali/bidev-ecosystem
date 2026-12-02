import { NextResponse } from "next/server";

export const ADMIN_PAGE_SIZE = 50;

export function getPage(searchParams: URLSearchParams): number {
  const parsed = Number(searchParams.get("page"));
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 1;
}

export function getPageRange(page: number): [number, number] {
  const from = (page - 1) * ADMIN_PAGE_SIZE;
  return [from, from + ADMIN_PAGE_SIZE];
}

export function pageResponse<T>(rows: T[], page: number): NextResponse {
  const hasMore = rows.length > ADMIN_PAGE_SIZE;
  return NextResponse.json(rows.slice(0, ADMIN_PAGE_SIZE), {
    headers: {
      "X-Has-More": String(hasMore),
      "X-Current-Page": String(page),
    },
  });
}
