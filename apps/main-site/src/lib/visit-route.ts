import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { visitApi, type VisitDb } from "./visit-api";

/** Route handler for `next dev`; in production worker.ts answers first. */
export async function visitRoute(request: Request): Promise<Response> {
  const db = getCloudflareContext().env.DB as unknown as VisitDb | undefined;
  return (await visitApi(request, db)) ?? new Response(null, { status: 404 });
}
