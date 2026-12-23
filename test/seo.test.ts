import { afterEach, describe, expect, it, vi } from "vitest"
import { pageMetadata, siteMetadata, RELEASE_SHA } from "../lib/site/metadata"
import { INDEX } from "../lib/site/copy/index"
import { SECURITY } from "../lib/site/copy/security"
import { COMPARE } from "../lib/site/copy/compare"
import { PRICING } from "../lib/site/copy/pricing"
import { DOCS } from "../lib/site/copy/docs"
import { DOWNLOAD } from "../lib/site/copy/download"
import { LOGO } from "../lib/site/copy/logo"
import { LANGS, PAGES, pathOf, type Page } from "../lib/site/i18n"

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

const metaOf = (page: Page, lang: "en" | "id") =>
  ({ index: INDEX, security: SECURITY, compare: COMPARE, pricing: PRICING, docs: DOCS, download: DOWNLOAD, logo: LOGO } as const)[page as Exclude<Page, "states">][lang].meta
describe("the metadata of every page", () => {
  it("has its own title, description, canonical address and Open Graph, in each language", () => {
    for (const page of PAGES) {
      for (const lang of LANGS) {
        const m = metaOf(page, lang)
        const meta = pageMetadata(lang, page, m)
        expect(meta.title).toEqual({ absolute: m.title })
        expect(meta.description).toBe(m.description)
        expect(meta.alternates?.canonical).toBe(pathOf(lang, page))
        expect(meta.alternates?.languages).toEqual({ en: pathOf("en", page), id: pathOf("id", page), "x-default": pathOf("en", page) })
        expect(meta.openGraph).toMatchObject({ type: "website", locale: lang === "en" ? "en_US" : "id_ID", url: pathOf(lang, page), siteName: "cops", title: m.title })
        expect(meta.twitter).toMatchObject({ card: "summary_large_image", title: m.title })
      }
    }
  })

  it("keeps a title and a description of a length a search result shows, and a different one per page", () => {
    for (const lang of LANGS) {
      const titles = PAGES.map((p) => metaOf(p, lang).title)
      expect(new Set(titles).size).toBe(titles.length)
      for (const page of PAGES) {
        // the approved copy of the home page is the longest, at 201 characters
        expect(metaOf(page, lang).description.length, `${page}/${lang}`).toBeLessThanOrEqual(210)
        expect(metaOf(page, lang).title.length, `${page}/${lang}`).toBeLessThanOrEqual(80)
      }
    }
  })

  it("sets the icons, the Apple icon included, which a file convention alone would lose", () => {
    const meta = siteMetadata("id")
    expect(meta.icons).toEqual({ icon: "/icon.svg", apple: "/apple-icon.png" })
    expect(String(meta.metadataBase)).toBe("https://cops.efolusi.com/")
  })

  it("carries the release marker, the same commit /healthz reports, on every page of both languages", () => {
    // next.config.mjs inlines RELEASE_SHA from GITHUB_SHA (a 40-hex commit) or "dev" outside CI; Next renders
    // `other` as `<meta name="release" content="...">` in the head. scripts/check-live-pages.mjs reads it off
    // each page after a deploy. Outside CI, with no GITHUB_SHA, the marker is "dev".
    expect(RELEASE_SHA).toMatch(/^([0-9a-f]{40}|dev)$/)
    for (const lang of ["en", "id"] as const) {
      expect(siteMetadata(lang).other).toEqual({ release: RELEASE_SHA })
    }
  })
})

describe("robots.txt and the sitemap", () => {
  it("allow the production host, list every page in both languages with their alternates, and keep /healthz out", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "")
    vi.resetModules()
    const robots = (await import("../app/robots")).default()
    expect(robots.rules).toEqual({ userAgent: "*", allow: "/", disallow: ["/healthz"] })
    expect(robots.sitemap).toBe("https://cops.efolusi.com/sitemap.xml")
    const sitemap = (await import("../app/sitemap")).default()
    expect(sitemap).toHaveLength(PAGES.length * 2)
    expect(sitemap.map((e) => e.url)).toContain("https://cops.efolusi.com/id/security")
    expect(sitemap.map((e) => e.url)).not.toContain("https://cops.efolusi.com/states")
    const home = sitemap.find((e) => e.url === "https://cops.efolusi.com/")!
    expect(home.alternates?.languages).toEqual({ en: "https://cops.efolusi.com/", id: "https://cops.efolusi.com/id" })
  })

  it("close every other host to crawlers, and advertise no page there", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://preview.example.test")
    vi.resetModules()
    const robots = (await import("../app/robots")).default()
    expect(robots.rules).toEqual({ userAgent: "*", disallow: "/" })
    expect(robots.sitemap).toBeUndefined()
    expect((await import("../app/sitemap")).default()).toEqual([])
  })
})
