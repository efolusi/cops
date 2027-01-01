import type { Metadata, Viewport } from "next"
import { siteOrigin } from "../seo/hosts"
import { INDEX } from "./copy/index"
import { OG_LOCALE, pathOf, type Lang, type Page } from "./i18n"
import { OG_PATHS, OG_SIZE } from "./og"

/** The text of a page's head: its title and the description a search result shows. */
export type PageMeta = { title: string; description: string }

/**
 * The card a link shows in a chat or on a social network: one per language (app/og/<lang>.png), the same for
 * every page of that language. The address is given here, not found by a file convention, so a test can read it.
 */
function card(lang: Lang) {
  const { width, height } = OG_SIZE
  return { url: OG_PATHS[lang], width, height, alt: INDEX[lang].meta.card }
}

/**
 * The release marker every page carries in its head: `<meta name="release" content="<commit>">`, the commit this
 * build ran on (GITHUB_SHA, inlined by next.config.mjs as RELEASE_SHA), or "dev" outside CI. It is the same commit
 * /healthz reports, in the shared form komando, zoyya and efolusi.com send, so one check after a deploy
 * (scripts/check-live-pages.mjs) reads it off every page and off /healthz and sees the whole site is of this build.
 */
export const RELEASE_SHA = process.env.RELEASE_SHA || "dev"

/**
 * The release of the logo files, carried as `?v=` on every icon address so a browser fetches the new icons after a
 * logo change instead of a cached old one. Bump it when the files in public/ (favicon.ico, icon.svg, the PNGs)
 * change (search-json-ld-note.md, "Favicons").
 */
export const ICON_VERSION = "2026-12-24"

/** Metadata every page of one root layout starts from (title template, icons, the social card, the release marker). */
export function siteMetadata(lang: Lang): Metadata {
  const { description } = INDEX[lang].meta
  return {
    metadataBase: new URL(siteOrigin()),
    title: { default: "Cops", template: "%s | Cops" },
    description,
    other: { release: RELEASE_SHA },
    manifest: "/manifest.webmanifest",
    icons: {
      // The favicon set built from the box logo in efolusi/efolusi (public/). The ICO answers /favicon.ico at the
      // root too, for readers that ask for that path; sizes="32x32" on it keeps SVG-capable browsers on icon.svg.
      icon: [
        { url: `/favicon.ico?v=${ICON_VERSION}`, sizes: "32x32" },
        { url: `/icon.svg?v=${ICON_VERSION}`, type: "image/svg+xml" },
      ],
      apple: `/apple-touch-icon.png?v=${ICON_VERSION}`,
    },
    openGraph: { type: "website", locale: OG_LOCALE[lang], url: pathOf(lang, "index"), siteName: "Cops", title: "Cops", description, images: [card(lang)] },
    twitter: { card: "summary_large_image", title: "Cops", description, images: [OG_PATHS[lang]] },
  }
}

/** The browser bar takes the colour of the page: Meridian's --surface-page in each theme (test/meridian.test.ts). */
export const siteViewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FCFBF9" },
    { media: "(prefers-color-scheme: dark)", color: "#1C1814" },
  ],
}

/**
 * Metadata of one page. Both languages list each other as alternates, and the language picker at `/` as the one
 * for everybody else, so a search engine shows the page in the visitor's language. An openGraph or
 * twitter object replaces the layout's, it does not merge: the card is named again here.
 */
export function pageMetadata(lang: Lang, page: Page, meta: PageMeta): Metadata {
  const url = pathOf(lang, page)
  return {
    title: { absolute: meta.title },
    description: meta.description,
    alternates: {
      canonical: url,
      languages: { en: pathOf("en", page), id: pathOf("id", page), "x-default": "/" },
    },
    openGraph: { type: "website", locale: OG_LOCALE[lang], url, siteName: "Cops", title: meta.title, description: meta.description, images: [card(lang)] },
    twitter: { card: "summary_large_image", title: meta.title, description: meta.description, images: [OG_PATHS[lang]] },
  }
}
