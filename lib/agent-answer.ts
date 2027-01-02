import { agentResponse, markdownPath } from "@efolusi/meridian/agent"
import { LANGS, PAGES, pathOf } from "./site/i18n"

/** Reads one of the Worker's static assets, where the Markdown copies are (scripts/markdown.mjs writes them in the build). */
type ReadAsset = (request: Request) => Promise<Response>

/** The pages that have a Markdown copy: the ones of the sitemap. */
const COPIED = new Set(LANGS.flatMap((lang) => PAGES.map((page) => pathOf(lang, page))))

/**
 * What an AI agent gets from a page, by the standard of every Efolusi site (Meridian's @efolusi/meridian/agent):
 *
 * - `Accept: text/markdown` ranked above HTML answers the Markdown copy, the file that also answers at the page's
 *   address with .md (/en/pricing.md);
 * - the HTML page carries a Link header to /llms.txt, to its Markdown copy and to the index of the agent skill;
 * - both say `Vary: Accept`, so a cache keeps them apart.
 *
 * Every other address and method passes untouched.
 */
export async function answerForAgents(request: Request, readAsset: ReadAsset, page: () => Promise<Response>): Promise<Response> {
  const url = new URL(request.url)
  if (!["GET", "HEAD"].includes(request.method) || !COPIED.has(url.pathname)) return page()
  return agentResponse(request, {
    html: page,
    markdown: () => readAsset(new Request(new URL(markdownPath(url.pathname), url), { method: request.method })),
    skills: true,
  })
}
