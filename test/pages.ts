import { createElement, type ComponentType } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { IconNames } from "@efolusi/meridian/icons/IconNames"
import { ThemeProvider } from "../components/shared/theme-provider"
import { ComparePage } from "../components/site/pages/compare-page"
import { DocsPage } from "../components/site/pages/docs-page"
import { DownloadPage } from "../components/site/pages/download-page"
import { IndexPage } from "../components/site/pages/index-page"
import { LogoPage } from "../components/site/pages/logo-page"
import { PricingPage } from "../components/site/pages/pricing-page"
import { SecurityPage } from "../components/site/pages/security-page"
import { NotFoundPage } from "../components/site/pages/state-pages"
import { StatesPage } from "../components/site/pages/states-page"
import { LANGS, type Lang, type Page } from "../lib/site/i18n"

const BODIES: Record<Page, ComponentType<{ lang: Lang }>> = {
  index: IndexPage,
  security: SecurityPage,
  compare: ComparePage,
  pricing: PricingPage,
  docs: DocsPage,
  download: DownloadPage,
  logo: LogoPage,
  states: StatesPage,
}

// <IconNames> provides every Meridian glyph by name, the way AppProviders does in the real app (Meridian 2.20.0).
const wrap = (node: ReturnType<typeof createElement>) => createElement(IconNames, null, createElement(ThemeProvider, null, node))

/** The markup of one page's body (header, main, footer), as the server renders it. */
export function renderPage(page: Page, lang: Lang): string {
  return renderToStaticMarkup(wrap(createElement(BODIES[page], { lang })))
}

export function renderNotFound(lang: Lang = "en"): string {
  return renderToStaticMarkup(wrap(createElement(NotFoundPage, { lang })))
}

/** Every page in every language: [page, lang, markup]. */
export const ALL_PAGES: [Page, Lang, string][] = (Object.keys(BODIES) as Page[]).flatMap((page) => LANGS.map((lang) => [page, lang, renderPage(page, lang)] as [Page, Lang, string]))

const decode = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&")

/**
 * The text a page shows as code: every <code>, every typed command of a terminal (.c), and every line of text in
 * a picture. A cops command is one of these that starts with `cops ` (or `COPS_AGENT=1 cops `, or `$ cops `).
 */
export function codeTexts(html: string): string[] {
  const out: string[] = []
  for (const m of html.matchAll(/<code[^>]*>([\s\S]*?)<\/code>/g)) out.push(decode(m[1].replace(/<[^>]+>/g, "")))
  for (const m of html.matchAll(/<span class="c">([^<]*)<\/span>/g)) out.push(decode(m[1]))
  for (const m of html.matchAll(/<text[^>]*>([^<]*)<\/text>/g)) out.push(decode(m[1]))
  return out
}

export function commandsIn(html: string): string[] {
  return codeTexts(html)
    .map((t) => t.replace(/^\$ /, "").trim())
    .filter((t) => /^(COPS_AGENT=1 )?cops( |$)/.test(t))
}
