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

/** Metadata every page of one root layout starts from (title template, icons, the social card). */
export function siteMetadata(lang: Lang): Metadata {
  const { description } = INDEX[lang].meta
  return {
    metadataBase: new URL(siteOrigin()),
    title: { default: "cops", template: "%s | cops" },
    description,
    icons: {
      icon: "/icon.svg",
      // Setting `icons` replaces the file-convention tags, so app/apple-icon.png has to be listed here or iOS never sees it.
      apple: "/apple-icon.png",
    },
    openGraph: { type: "website", locale: OG_LOCALE[lang], url: pathOf(lang, "index"), siteName: "cops", title: "cops", description, images: [card(lang)] },
    twitter: { card: "summary_large_image", title: "cops", description, images: [OG_PATHS[lang]] },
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
 * Metadata of one page. Both languages list each other as alternates, so a search engine shows the page in
 * the visitor's language. An openGraph or twitter object replaces the layout's, it does not merge: the card is
 * named again here.
 */
export function pageMetadata(lang: Lang, page: Page, meta: PageMeta): Metadata {
  const url = pathOf(lang, page)
  return {
    title: { absolute: meta.title },
    description: meta.description,
    alternates: {
      canonical: url,
      languages: { en: pathOf("en", page), id: pathOf("id", page), "x-default": pathOf("en", page) },
    },
    openGraph: { type: "website", locale: OG_LOCALE[lang], url, siteName: "cops", title: meta.title, description: meta.description, images: [card(lang)] },
    twitter: { card: "summary_large_image", title: meta.title, description: meta.description, images: [OG_PATHS[lang]] },
  }
}
