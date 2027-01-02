import { linkHeader } from "@efolusi/meridian/agent"
import { chooseLanguage, guessRedirectHeaders } from "@efolusi/meridian/lang"
import { OLD_ENGLISH_PATHS } from "./site/i18n"

/**
 * The language rule of every Efolusi site (Meridian's @efolusi/meridian/lang): English under /en, Indonesian
 * under /id.
 *
 * - `/` is no page, only the picker: a 307 to /en or /id by the remembered language (the cookie `lang`), then the
 *   browser's Accept-Language, then the country, then English. It is the only place that reads the cookie, and its
 *   answer is kept out of every cache. Its Link header is the one of the page it leads to, for an agent that asks `/`.
 * - The English addresses from before /en (/pricing and the others) answer a permanent 308 to the same page under
 *   /en, because links from outside point there. Only those exact addresses move, each to a path written here, so a
 *   redirect never leaves the site; a file such as /robots.txt or /og/en.png is not one of them.
 * - Every other address answers itself, whoever asks. The page's own script remembers the language
 *   (components/shared/remember-language.tsx), so no answer carries Set-Cookie.
 *
 * The Worker asks this first (worker.ts). `next dev` and `next start` do not run the Worker: there `/` is a 404.
 */
export function languageRedirect(request: Request): Response | null {
  const { pathname, search } = new URL(request.url)
  if (pathname === "/") {
    const home = `/${chooseLanguage(request).lang}`
    return new Response(null, { status: 307, headers: { Location: home + search, Link: linkHeader(home, { skills: true }), ...guessRedirectHeaders() } })
  }
  const old = OLD_ENGLISH_PATHS.find((path) => pathname === path || pathname === `${path}/`)
  if (old) return new Response(null, { status: 308, headers: { Location: `/en${old}${search}` } })
  return null
}
