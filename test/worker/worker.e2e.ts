import { describe, expect, it, vi } from "vitest"
import { PUBLIC_PATHS } from "../../app/sitemap"
import { PAGE_CACHE_CONTROL } from "../../lib/page-cache"
import { Chrome, type Tab } from "../browser/chrome"

// The built Worker, asked over HTTP as a visitor asks it (opennextjs-cloudflare preview).
const SITE = process.env.WORKER_URL
if (!SITE) throw new Error("WORKER_URL is not set: start the built Worker (opennextjs-cloudflare preview) and point WORKER_URL at it")

const ORIGIN = "https://cops.efolusi.com"
const ask = (path: string, headers: Record<string, string> = {}) => fetch(SITE + path, { headers, redirect: "manual" })
/** Where a redirect leads, as a path: the preview may write its own host in front. */
const leadsTo = (response: Response) => {
  const { pathname, search } = new URL(response.headers.get("location") ?? "", SITE)
  return pathname + search
}

describe("the address of a page", () => {
  it.each(PUBLIC_PATHS)("%s answers the page to everyone alike, and stores nothing", async (path) => {
    const lang = path.slice(1, 3)
    const rest = path.slice(3)
    for (const cookie of ["lang=en", "lang=id"]) {
      const r = await ask(path, { cookie, "accept-language": "id-ID" })
      const html = await r.text()
      expect(r.status).toBe(200)
      expect(r.headers.get("set-cookie")).toBeNull()
      expect(r.headers.get("cache-control")).toBe(PAGE_CACHE_CONTROL)
      expect(html).toMatch(new RegExp(`<html lang="${lang}"`))
      expect(html).toContain(`<link rel="canonical" href="${ORIGIN}${path}"/>`)
      const alternates = Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/gi)].map((m) => [m[1], new URL(m[2]).href]))
      expect(alternates).toEqual({ en: `${ORIGIN}/en${rest}`, id: `${ORIGIN}/id${rest}`, "x-default": `${ORIGIN}/` })
    }
  })
})

describe("the picker at /", () => {
  it("answers a 307 that no cache keeps, by the remembered language first", async () => {
    const readers: [Record<string, string>, string][] = [
      [{ "accept-language": "id-ID" }, "/id?a=1"],
      [{ "accept-language": "en-US" }, "/en?a=1"],
      [{ "accept-language": "id-ID", cookie: "lang=en" }, "/en?a=1"],
    ]
    for (const [headers, to] of readers) {
      const r = await ask("/?a=1", headers)
      expect(r.status).toBe(307)
      expect(leadsTo(r)).toBe(to)
      expect(r.headers.get("cache-control")).toBe("private, no-store")
      expect(r.headers.get("set-cookie")).toBeNull()
    }
  })

  it("sends a reader from Indonesia who opened /en back to /en", async () => {
    const chrome = await Chrome.start()
    try {
      const tab = await chrome.open(`${SITE}/healthz`, { width: 1280, theme: "light" })
      await tab.send("Network.enable")
      await tab.send("Network.setExtraHTTPHeaders", { headers: { "Accept-Language": "id-ID,id;q=0.9" } })
      const go = async (path: string, lands: string, remembered: string) => {
        await tab.send("Page.navigate", { url: SITE + path })
        await vi.waitFor(async () => expect(await state(tab)).toEqual([lands, remembered]), { timeout: 20_000, interval: 100 })
      }
      await go("/", "/id", "lang=id")
      await go("/en", "/en", "lang=en")
      await go("/", "/en", "lang=en")
    } finally {
      await chrome.stop()
    }
  })
})
const state = (tab: Tab) => tab.ev<string[]>(`[location.pathname, document.cookie]`)

describe("an English address from before /en", () => {
  it("answers a 308 to the same page under /en", async () => {
    for (const page of ["security", "compare", "pricing", "docs", "download", "logo", "states"]) {
      const r = await ask(`/${page}?a=1`, { cookie: "lang=id" })
      expect(r.status, page).toBe(308)
      expect(leadsTo(r), page).toBe(`/en/${page}?a=1`)
      expect((await ask(`/en/${page}`)).status, page).toBe(200)
    }
  })
})

describe("an address that is a file or is read by a machine", () => {
  it.each(["/robots.txt", "/sitemap.xml", "/llms.txt", "/llms-full.txt", "/healthz", "/og/en.png", "/og/id.png", "/favicon.ico", "/icon.svg", "/brands/go.svg", "/manifest.webmanifest"])("%s answers itself", async (path) => {
    const r = await ask(path, { cookie: "lang=id" })
    expect(r.status).toBe(200)
    expect(r.headers.get("set-cookie")).toBeNull()
  })
})

describe("an address with no page", () => {
  it.each([
    ["/en/nothing", "en"],
    ["/id/nothing", "id"],
    ["/nothing", "en"],
  ])("%s answers a 404 in its language (%s)", async (path, lang) => {
    const r = await ask(path)
    expect(r.status).toBe(404)
    expect(await r.text()).toMatch(new RegExp(`<html lang="${lang}"`))
  })
})
