import type { Page } from "@/lib/site/i18n"

/**
 * The day each page's content last changed, read from git, not the build clock:
 * `git log -1 --format=%cs -- lib/site/copy/<page>.ts`. It is kept here on purpose so a rebuild never moves it
 * to the build date (the sitemap's `lastmod` and a docs page's `dateModified` must be the content's date). When a
 * page's copy changes, move its date here in the same change; test/seo.test.ts checks each is a real past day.
 */
export const CONTENT_MODIFIED: Record<Exclude<Page, "states">, string> = {
  index: "2026-12-23",
  security: "2026-12-23",
  compare: "2026-12-23",
  pricing: "2026-12-23",
  docs: "2026-12-23",
  download: "2026-12-23",
  logo: "2026-12-23",
}
