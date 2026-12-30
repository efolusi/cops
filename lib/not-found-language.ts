/**
 * The 404 in the language of the address. Next has one page for every address that matches no route
 * (app/global-not-found.tsx), prerendered in English. For an address under /id the Worker answers with the
 * prerendered Indonesian page instead, still with status 404, so no page has to be rendered on a request.
 * `next dev` and `next start` do not run the Worker: there the English page answers every address.
 */
export const MISSING_ID_PATH = "/id/missing"

const isHtml = (r: Response) => (r.headers.get("content-type") ?? "").startsWith("text/html")
const as404 = (r: Response) => new Response(r.body, { status: 404, headers: r.headers })

/** The site's answer to `request`; `site` is the site itself. */
export async function answerInLanguage(request: Request, site: (request: Request) => Promise<Response>): Promise<Response> {
  const response = await site(request)
  const { pathname } = new URL(request.url)
  if (!pathname.startsWith("/id/") || !isHtml(response)) return response
  // The page itself is no address to visit.
  if (pathname === MISSING_ID_PATH) return response.status === 200 ? as404(response) : response
  if (response.status !== 404 || !["GET", "HEAD"].includes(request.method)) return response
  // A new request, without the visitor's headers: an If-None-Match meant for the other page must not match here.
  try {
    const page = await site(new Request(new URL(MISSING_ID_PATH, request.url), { method: request.method }))
    if (page.status === 200 && isHtml(page)) return as404(page)
  } catch (error) {
    console.error("[cops site] the Indonesian 404 could not be read:", error)
  }
  return response
}
