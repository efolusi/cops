import { languageCookie } from "@efolusi/meridian/lang"
import { describe, expect, it } from "vitest"
import { PUBLIC_PATHS } from "../app/sitemap"
import { languageRedirect } from "../lib/language-redirect"

// English under /en, Indonesian under /id, and `/` is the picker between them. What the built Worker answers is in
// test/worker/worker.e2e.ts; here is every way the picker can choose, and the addresses it must leave alone.
const ask = (path: string, headers: Record<string, string> = {}) => languageRedirect(new Request(`https://cops.efolusi.com${path}`, { headers }))
const picked = (headers: Record<string, string> = {}) => ask("/", headers)?.headers.get("location")
const INDONESIA = { "accept-language": "id-ID,id;q=0.9,en;q=0.5", "cf-ipcountry": "ID" }

describe("the picker at /", () => {
  it("follows the remembered language, then the browser, then the country, then English", () => {
    expect(picked({ ...INDONESIA, cookie: "theme=x; lang=en" })).toBe("/en")
    expect(picked({ cookie: "lang=id", "accept-language": "en-US", "cf-ipcountry": "US" })).toBe("/id")
    expect(picked({ "accept-language": "id-ID,id;q=0.9", "cf-ipcountry": "US" })).toBe("/id")
    expect(picked({ "accept-language": "en-GB,en;q=0.9", "cf-ipcountry": "ID" })).toBe("/en")
    expect(picked({ "accept-language": "fr-FR", "cf-ipcountry": "ID" })).toBe("/id")
    expect(picked({ "accept-language": "fr-FR", "cf-ipcountry": "FR" })).toBe("/en")
    expect(picked()).toBe("/en")
    expect(picked({ cookie: "lang=//example.com" })).toBe("/en")
  })

  it("sends a reader from Indonesia who opened /en back to /en", () => {
    expect(picked(INDONESIA)).toBe("/id")
    // what the page's own script stores when /en opens (components/shared/remember-language.tsx)
    const stored = languageCookie("en").split(";")[0]
    expect(picked({ ...INDONESIA, cookie: stored })).toBe("/en")
  })

  it("answers a 307 that no cache keeps, with the query, and stores nothing", () => {
    const r = ask("/?ref=a", INDONESIA)!
    expect(r.status).toBe(307)
    expect(r.headers.get("location")).toBe("/id?ref=a")
    expect(r.headers.get("cache-control")).toBe("private, no-store")
    expect(r.headers.get("set-cookie")).toBeNull()
  })
})

describe("an English address from before /en", () => {
  it("answers a 308 to the same page under /en, with the query, whoever asks", () => {
    for (const page of ["security", "compare", "pricing", "docs", "download", "logo", "states"]) {
      for (const path of [`/${page}`, `/${page}/`]) {
        const r = ask(`${path}?x=1`, { ...INDONESIA, cookie: "lang=id" })
        expect(r?.status, path).toBe(308)
        expect(r?.headers.get("location"), path).toBe(`/en/${page}?x=1`)
        expect(r?.headers.get("set-cookie"), path).toBeNull()
      }
    }
  })
})

describe("every other address", () => {
  it("is a page under /en or /id that answers itself, whoever asks", () => {
    expect(PUBLIC_PATHS).toHaveLength(14)
    for (const path of PUBLIC_PATHS) {
      expect(path).toMatch(/^\/(en|id)(\/[a-z]+)?$/)
      expect(ask(path, { ...INDONESIA, cookie: "lang=id" }), path).toBeNull()
      expect(ask(path, { cookie: "lang=en" }), path).toBeNull()
    }
  })

  it("is not moved when it is a file, is read by a machine, or is no page", () => {
    const files = ["/robots.txt", "/sitemap.xml", "/llms.txt", "/llms-full.txt", "/.well-known/security.txt", "/healthz", "/og/en.png", "/favicon.ico", "/brands/go.svg", "/manifest.webmanifest", "/_next/static/x.js"]
    for (const path of [...files, "/pricingx", "/docs/more", "/nothing", "//example.com", "//example.com/docs", "/docs//example.com"]) expect(ask(path, INDONESIA), path).toBeNull()
  })
})
