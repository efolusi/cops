/**
 * The Worker: OpenNext's, with the language redirects in front (lib/language-redirect.ts: the picker at `/` and
 * the addresses from before /en), the Markdown copy of a page for an agent that asks for it (lib/agent-answer.ts),
 * and two changes on the way out. Every page leaves with the cache rule of
 * lib/page-cache.ts, so no cache keeps an old page, and an address under /id that has no page gets the 404 in
 * Indonesian (lib/not-found-language.ts). wrangler.jsonc names this file as `main`;
 * `opennextjs-cloudflare build` writes .open-next/worker.js before wrangler bundles this one.
 */
// @ts-ignore -- .open-next/worker.js is written by `opennextjs-cloudflare build` and has no types.
import handler from "./.open-next/worker.js"
import { answerForAgents } from "./lib/agent-answer"
import { languageRedirect } from "./lib/language-redirect"
import { answerInLanguage } from "./lib/not-found-language"
import { withPageCache } from "./lib/page-cache"

/** The bindings of wrangler.jsonc: only the static assets. */
type Env = { ASSETS: { fetch(request: Request): Promise<Response> } }
/** The part of the Workers execution context OpenNext uses. */
type Context = { waitUntil(promise: Promise<unknown>): void; passThroughOnException(): void }

// OpenNext's worker.js also exports Durable Object classes (DOQueueHandler, DOShardedTagCache, BucketCachePurge)
// for bindings this site does not declare; export them again here if wrangler.jsonc ever does.
export default {
  async fetch(incoming: Request, env: Env, ctx: Context): Promise<Response> {
    const redirect = languageRedirect(incoming)
    if (redirect) return redirect
    return answerForAgents(
      incoming,
      (file) => env.ASSETS.fetch(file),
      () =>
        answerInLanguage(incoming, async (request) => {
          return withPageCache(await handler.fetch(request, env, ctx))
        }),
    )
  },
}
