import type { MetadataRoute } from "next"
import { LANGS, PAGES, pathOf } from "@/lib/site/i18n"
import { PRODUCTION_HOST, isProductionHost } from "@/lib/seo/hosts"
import { CONTENT_MODIFIED } from "@/lib/seo/content-dates"

/**
 * Every page a visitor can read, in both languages. Each entry names both languages and the picker at `/` as
 * alternates, as the page does with `hreflang`. The 404 and /healthz are not pages to index.
 */
export const PUBLIC_PATHS = PAGES.flatMap((page) => LANGS.map((lang) => pathOf(lang, page)))

export default function sitemap(): MetadataRoute.Sitemap {
  // Non-production hosts answer Disallow: / in robots.txt, so there is nothing to advertise: an empty urlset
  // rather than a list of preview URLs.
  if (!isProductionHost()) return []
  const url = (path: string) => `https://${PRODUCTION_HOST}${path}`
  return PAGES.flatMap((page) =>
    LANGS.map((lang) => ({
      url: url(pathOf(lang, page)),
      // The day the page's content last changed (lib/seo/content-dates.ts), not the build day.
      lastModified: CONTENT_MODIFIED[page as Exclude<typeof page, "states">],
      changeFrequency: "weekly" as const,
      priority: page === "index" ? 1 : 0.8,
      alternates: { languages: { en: url(pathOf("en", page)), id: url(pathOf("id", page)), "x-default": url("/") } },
    })),
  )
}
