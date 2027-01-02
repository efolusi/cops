import { afterEach, describe, expect, it, vi } from "vitest"
import { pageMetadata, siteMetadata, RELEASE_SHA, ICON_VERSION } from "../lib/site/metadata"
import { CONTENT_MODIFIED } from "../lib/seo/content-dates"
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
        expect(meta.alternates?.languages).toEqual({ en: pathOf("en", page), id: pathOf("id", page), "x-default": "/" })
        expect(meta.openGraph).toMatchObject({ type: "website", locale: lang === "en" ? "en_US" : "id_ID", url: pathOf(lang, page), siteName: "Cops", title: m.title })
        expect(meta.twitter).toMatchObject({ card: "summary_large_image", title: m.title })
      }
    }
  })

  it("keeps a title and a description of a length a search result shows, and a different one per page", () => {
    for (const lang of LANGS) {
      const titles = PAGES.map((p) => metaOf(p, lang).title)
      expect(new Set(titles).size).toBe(titles.length)
      for (const page of PAGES) {
        expect(metaOf(page, lang).description.length, `${page}/${lang}`).toBeLessThanOrEqual(210)
        expect(metaOf(page, lang).title.length, `${page}/${lang}`).toBeLessThanOrEqual(80)
      }
    }
  })

  it("keeps the home meta description in the 110-160 range a search result shows, in both languages", () => {
    for (const lang of LANGS) {
      const len = INDEX[lang].meta.description.length
      expect(len, `${lang}: ${len}`).toBeGreaterThanOrEqual(110)
      expect(len, `${lang}: ${len}`).toBeLessThanOrEqual(160)
    }
  })

  it("sets the favicon set built from the box logo and the manifest, with a version on every icon address", () => {
    const meta = siteMetadata("id")
    expect(meta.manifest).toBe("/manifest.webmanifest")
    expect(meta.icons).toEqual({
      icon: [
        { url: `/favicon.ico?v=${ICON_VERSION}`, sizes: "32x32" },
        { url: `/icon.svg?v=${ICON_VERSION}`, type: "image/svg+xml" },
      ],
      apple: `/apple-touch-icon.png?v=${ICON_VERSION}`,
    })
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
    const robots = await (await import("../app/robots.txt/route")).GET().text()
    expect(robots).toMatch(/^User-agent: \*\nContent-Signal: search=yes, ai-input=yes, ai-train=yes\nAllow: \/\nDisallow: \/healthz\n/)
    expect(robots).toContain("\nSitemap: https://cops.efolusi.com/sitemap.xml\n")
    const sitemap = (await import("../app/sitemap")).default()
    expect(sitemap).toHaveLength(PAGES.length * 2)
    expect(sitemap.map((e) => e.url)).toContain("https://cops.efolusi.com/id/security")
    expect(sitemap.map((e) => e.url)).not.toContain("https://cops.efolusi.com/en/states")
    const home = sitemap.find((e) => e.url === "https://cops.efolusi.com/en")!
    expect(home.alternates?.languages).toEqual({ en: "https://cops.efolusi.com/en", id: "https://cops.efolusi.com/id", "x-default": "https://cops.efolusi.com/" })
    // every entry carries a lastmod from the content's date, not the build day
    expect(home.lastModified).toBe(CONTENT_MODIFIED.index)
    for (const e of sitemap) expect(e.lastModified, e.url).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it("keeps a real, past content date for every page", () => {
    const n = new Date()
    const today = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`
    for (const page of PAGES) {
      const d = CONTENT_MODIFIED[page as Exclude<Page, "states">]
      expect(d, page).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(d <= today, `${page}: ${d} is in the future`).toBe(true)
    }
  })

  it("close every other host to crawlers, and advertise no page there", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://preview.example.test")
    vi.resetModules()
    const robots = await (await import("../app/robots.txt/route")).GET().text()
    expect(robots).toBe("User-agent: *\nDisallow: /\n")
    expect((await import("../app/sitemap")).default()).toEqual([])
  })
})
