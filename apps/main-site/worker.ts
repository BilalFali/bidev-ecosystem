// Entry point of the Cloudflare Worker (see "main" in wrangler.jsonc).
// @ts-ignore: created by the OpenNext build
import site from "./.open-next/worker.js";
import { visitApi, type VisitDb } from "./src/lib/visit-api";

// @ts-ignore: created by the OpenNext build
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";

const worker = {
  async fetch(request: Request, env: { DB?: VisitDb }, ctx: unknown): Promise<Response> {
    return (await visitApi(request, env.DB)) ?? site.fetch(request, env, ctx);
  },
};

export default worker;
