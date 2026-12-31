import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import GlobalError from "../app/global-error"
import { HELP_MAIL, NEW_ISSUE_URL } from "../lib/addresses"
import { LEGAL_ENTITY, MAKER } from "../lib/legal"
import { buildLlms, buildLlmsFull } from "../lib/seo/llms"
import { pageGraph } from "../lib/seo/structured-data"
import { LOGO } from "../lib/site/copy/logo"
import { PRICING } from "../lib/site/copy/pricing"
import { LANGS, pathOf, type Lang } from "../lib/site/i18n"
import { ALL_PAGES, renderNotFound, renderPage } from "./pages"

// The facts every page has to tell the same way: who makes Cops, what it costs, where to get help, and which parts
// are paid.
const EVERY: [string, Lang, string][] = [
  ...ALL_PAGES.map(([page, lang, html]) => [`${page} (${lang})`, lang, html] as [string, Lang, string]),
  ...LANGS.map((lang) => [`404 (${lang})`, lang, renderNotFound(lang)] as [string, Lang, string]),
]
const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, " ")
const sectionOf = (html: string, id: string) => html.slice(html.indexOf(`<section class="sec sunken" id="${id}"`)).split("</section>")[0]

describe("help", () => {
  it("is on every page: the mail address, readable, and a link to open an issue", () => {
    expect(HELP_MAIL).toBe("hi@efolusi.com")
    expect(NEW_ISSUE_URL).toBe("https://github.com/sgnd/cops/issues/new")
    const broken = renderToStaticMarkup(createElement(GlobalError, { error: new Error("x"), reset: () => {} }))
    for (const [where, html] of [...EVERY.map(([w, , h]) => [w, h]), ["the error page of the root layout", broken]]) {
      expect(html, where).toContain(`href="mailto:${HELP_MAIL}"`)
      expect(html, where).toContain(`href="${NEW_ISSUE_URL}"`)
      expect(text(html), where).toContain(HELP_MAIL)
    }
  })
})

describe("the maker", () => {
  it("is named the same way on every page: the person for the command line, the company for the paid parts", () => {
    for (const [where, , html] of EVERY) {
      const footer = text(html.slice(html.indexOf("<footer")))
      expect(footer, where).toContain(`${LEGAL_ENTITY} (Efolusi)`)
      expect(footer, where).toContain(`© ${MAKER}`)
      // no second company name anywhere on the page
      for (const [name] of text(html).matchAll(/\bPT \w+ \w+ \w+/g)) expect(name, where).toBe(LEGAL_ENTITY)
    }
  })

  it("is the same in llms.txt, llms-full.txt and the structured data", () => {
    for (const out of [buildLlms(), buildLlmsFull()]) {
      expect(out).toContain(`Made and published by ${MAKER}.`)
      expect(out).toContain(`${LEGAL_ENTITY} (Efolusi)`)
    }
    const graph = JSON.stringify(pageGraph("en", "index"))
    expect(graph).toContain(`"name":"${MAKER}"`)
    expect(graph).toContain(`"legalName":"${LEGAL_ENTITY}"`)
  })

  it("asks one price: llms.txt gives the free plan's price as the pricing page shows it", () => {
    for (const lang of LANGS) expect(text(renderPage("pricing", lang))).toContain(PRICING[lang].plans.free.price)
    expect(buildLlms()).toContain(`free, ${PRICING.en.plans.free.price} (IDR 0)`)
  })
})

describe("a link from an Indonesian page to English text", () => {
  it("says so: every footer link to the repository, and the licence on the pricing page", () => {
    for (const [where, lang, html] of EVERY) {
      if (lang !== "id") continue
      const columns = html.slice(html.indexOf('<div class="foot-col">'), html.indexOf('<div class="foot-bottom">'))
      const links = [...columns.matchAll(/<a href="https:\/\/github\.com[^"]*">([^<]*)<\/a>/g)].map(([, name]) => name)
      expect(links, where).toHaveLength(6)
      for (const name of links) expect(name, where).toContain("(bahasa Inggris)")
    }
    expect(PRICING.id.licence.from).toContain("berbahasa Inggris")
    expect(text(renderPage("compare", "id"))).toContain("Tes dan kodenya berbahasa Inggris")
  })
})

describe("the paid parts", () => {
  it("are said to be coming, by the company that will offer them", () => {
    for (const [where, lang, html] of EVERY) {
      expect(text(html.slice(html.indexOf("<footer"))), where).toContain(lang === "en" ? "will offer the paid parts of Cops, coming soon" : "akan menyediakan bagian berbayar Cops, segera hadir")
    }
    expect(buildLlms()).toContain("will offer the paid parts, coming soon")
  })

  it("are the same list, with the same names and plans, on the home page as in the pricing table", () => {
    for (const lang of LANGS) {
      const t = PRICING[lang].table
      // the rows of the rendered table the free plan does not hold, each with the plans that hold it
      const rows = [...renderPage("pricing", lang).matchAll(/<tr><th scope="row">([^<]*)<\/th>(.*?)<\/tr>/g)]
        .map(([, part, cells]) => ({ part, cells: cells.split("</td>").slice(0, 3).map((c) => !text(c).includes(t.no)) }))
        .filter(({ cells }) => !cells[0])
        .map(({ part, cells }) => [part, cells[1] ? t.inBoth : t.inTeam])
      expect(rows.length, lang).toBeGreaterThan(5)
      const cards = [...sectionOf(renderPage("index", lang), "product").matchAll(/<h3 class="t-h4">([^<]*)<\/h3><p class="t-small">([^<]*)<\/p>/g)].map(([, part, plan]) => [part, plan])
      expect(cards, lang).toEqual(rows)
    }
  })
})

describe("package and dependency", () => {
  it("calls the check that ran the dependency check, and tells it from the package check that is coming soon", () => {
    for (const [where, , html] of EVERY) {
      expect(text(html), where).not.toMatch(/(?<!The )\bpackage check\b/)
      expect(text(html), where).not.toMatch(/\bpemeriksaan paket\b/i)
    }
    expect(text(renderPage("index", "en"))).toMatch(/the dependency check matches your packages .* The package check, coming soon, is another one/)
    expect(text(renderPage("index", "id"))).toMatch(/pemeriksaan dependensi mencocokkan paket Anda .* Pemeriksaan package , segera hadir, adalah pemeriksaan lain/)
  })
})

describe("the logo page", () => {
  it("is linked from every page and says the name as it prints it", () => {
    for (const [where, lang, html] of EVERY) expect(html, where).toContain(`<a href="${pathOf(lang, "logo")}">${LOGO[lang].meta.title}</a>`)
    expect(LOGO.en.sheet.lockup).toContain("with a capital C")
    expect(LOGO.id.sheet.lockup).toContain("huruf C kapital")
    for (const lang of LANGS) expect(LOGO[lang].sheet.lockup).not.toMatch(/lower case|huruf kecil/)
  })
})
