import { readFileSync } from "node:fs"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import IndonesianLayout from "../app/(id)/layout"
import MissingPage, { metadata } from "../app/(id)/id/missing/page"
import { PUBLIC_PATHS } from "../app/sitemap"
import { answerInLanguage, MISSING_ID_PATH } from "../lib/not-found-language"
import { STATES } from "../lib/site/copy/states"
import { renderNotFound } from "./pages"

// Seen: a wrong address under /id got a page marked as English, with English first.
const html = (body: string, status: number) => new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8", "x-frame-options": "DENY" } })

/** A stand-in site: /id is a page, the Indonesian 404 is where the Worker looks for it, anything else is Next's one 404. */
function site(overrides: Record<string, () => Response> = {}) {
  const asked: Request[] = []
  const answer = async (request: Request) => {
    asked.push(request)
    const { pathname } = new URL(request.url)
    if (overrides[pathname]) return overrides[pathname]()
    if (pathname === "/id") return html("home", 200)
    if (pathname === MISSING_ID_PATH) return html("indonesian 404", 200)
    return html("english 404", 404)
  }
  return { asked, ask: (path: string, init?: RequestInit) => answerInLanguage(new Request(`https://site.invalid${path}`, init), answer) }
}

describe("the 404 in the language of the address", () => {
  it("answers an address under /id with the Indonesian page, status 404 and the headers of a page", async () => {
    const { ask, asked } = site()
    const r = await ask("/id/tidak-ada?x=1", { headers: { "if-none-match": '"e1"' } })
    expect(r.status).toBe(404)
    expect(await r.text()).toBe("indonesian 404")
    expect(r.headers.get("x-frame-options")).toBe("DENY")
    expect(asked[1].headers.get("if-none-match")).toBeNull()
  })

  it("leaves an English address, one without a language, a page that exists and a file alone", async () => {
    const { ask, asked } = site({ "/id/x.json": () => Response.json({}, { status: 404 }) })
    expect(await (await ask("/nothing")).text()).toBe("english 404")
    expect(await (await ask("/en/nothing")).text()).toBe("english 404")
    expect(await (await ask("/idea")).text()).toBe("english 404")
    expect((await ask("/id")).status).toBe(200)
    expect((await ask("/id/x.json")).headers.get("content-type")).toContain("json")
    expect(asked).toHaveLength(5)
  })

  it("answers 404 at the page's own address, and keeps the English 404 when the Indonesian one fails", async () => {
    expect((await site().ask(MISSING_ID_PATH)).status).toBe(404)
    const broken = await site({ [MISSING_ID_PATH]: () => html("error", 500) }).ask("/id/x")
    expect(broken.status).toBe(404)
    expect(await broken.text()).toBe("english 404")
  })

  it("keeps the 404 it has when reading the Indonesian one throws", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {})
    const r = await site({
      [MISSING_ID_PATH]: () => {
        throw new Error("no page")
      },
    }).ask("/id/x")
    expect(r.status).toBe(404)
    expect(await r.text()).toBe("english 404")
    expect(log).toHaveBeenCalledOnce()
    log.mockRestore()
  })

  it("is applied by the Worker to every request", () => {
    const code = readFileSync("worker.ts", "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\s+/g, " ")
    expect(code).toContain('import { answerInLanguage } from "./lib/not-found-language"')
    expect(code).toMatch(/async fetch\(incoming: Request, [^)]*\): Promise<Response> \{ const redirect = languageRedirect\(incoming\) if \(redirect\) return redirect return answerForAgents\( incoming, \(file\) => env\.ASSETS\.fetch\(file\), \(\) => answerInLanguage\(incoming, async \(request\) => \{ return withPageCache\(await handler\.fetch\(request, env, ctx\)\) \}\), \) \}/)
  })

  it("is a whole Indonesian document: its language, its heading first, the English one marked under it", () => {
    const markup = renderToStaticMarkup(createElement(IndonesianLayout, null, createElement("i")))
    expect(markup).toMatch(/^<html lang="id"[ >]/)
    expect(MissingPage().props.lang).toBe("id")
    const page = renderNotFound("id")
    expect(page).toMatch(new RegExp(`<h1[^>]*>${STATES.id.notFound.title}</h1>`))
    expect(page).toMatch(new RegExp(`<div class="state" lang="en"><h2[^>]*>${STATES.en.notFound.title}</h2>`))
    expect(page).toContain('href="/id/docs"')
  })

  it("is not indexed and not in the sitemap", () => {
    expect(metadata.robots).toEqual({ index: false })
    expect(metadata.title.absolute).toBe("Halaman tidak ditemukan · Cops")
    expect(PUBLIC_PATHS).not.toContain(MISSING_ID_PATH)
  })
})
