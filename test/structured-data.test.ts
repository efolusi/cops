import { describe, expect, it } from "vitest"
import { pageGraph } from "../lib/seo/structured-data"
import { CONTENT_MODIFIED } from "../lib/seo/content-dates"
import { INDEX } from "../lib/site/copy/index"
import { DOCS } from "../lib/site/copy/docs"
import { COPS_VERSION, PAGES, pathOf } from "../lib/site/i18n"

const ORG = "https://efolusi.com/#organization"
const HOLDER = "https://efolusi.com/#holder"
const SOFTWARE = "https://cops.efolusi.com/#software"

type Node = { "@type": string; [k: string]: unknown }
const graphOf = (data: object | null): Node[] => (data as { "@graph": Node[] })["@graph"]
const typed = (nodes: Node[], type: string) => nodes.find((n) => n["@type"] === type)!

describe("the home structured data", () => {
  const nodes = graphOf(pageGraph("en", "index"))

  it("joins the one company by @id, and the site is published by the Organization", () => {
    expect(typed(nodes, "Organization")["@id"]).toBe(ORG)
    expect((typed(nodes, "WebSite").publisher as Node)["@id"]).toBe(ORG)
    expect(typed(nodes, "WebSite").inLanguage).toEqual(["en", "id"])
  })

  it("holds the open-source CLI as the Person: author, copyrightHolder and publisher", () => {
    const sw = typed(nodes, "SoftwareApplication")
    expect((sw.author as Node)["@id"]).toBe(HOLDER)
    expect((sw.copyrightHolder as Node)["@id"]).toBe(HOLDER)
    expect((sw.publisher as Node)["@id"]).toBe(HOLDER)
    expect(typed(nodes, "Person")).toMatchObject({ "@id": HOLDER, name: "Sugeng Agung Suganda" })
  })

  it("describes the CLI with only facts the page shows, and the version auto-follows the release", () => {
    const sw = typed(nodes, "SoftwareApplication")
    expect(sw.description).toBe(INDEX.en.meta.description)
    expect(sw.softwareVersion).toBe(COPS_VERSION.replace(/^v/, ""))
    expect(sw.operatingSystem).toBe("macOS, Linux, Windows")
    expect(sw.offers).toMatchObject({ price: "0", priceCurrency: "IDR" })
    expect(sw).not.toHaveProperty("aggregateRating")
    expect(sw).not.toHaveProperty("review")
  })

  it("carries a FAQPage of the questions the home page already shows", () => {
    const faq = typed(nodes, "FAQPage")
    const questions = (faq.mainEntity as Node[]).map((q) => q.name)
    expect(questions).toEqual(INDEX.en.faq.items.map(([q]) => q))
  })
})

describe("the inner and docs structured data", () => {
  it("gives every inner page a BreadcrumbList back to the home page", () => {
    for (const page of PAGES) {
      if (page === "index") continue
      const nodes = graphOf(pageGraph("id", page))
      const crumb = typed(nodes, "BreadcrumbList")
      const items = crumb.itemListElement as Node[]
      expect(items[0]).toMatchObject({ position: 1, name: "Cops" })
      expect(items[1].item).toBe(`https://cops.efolusi.com${pathOf("id", page)}`)
    }
  })

  it("gives the docs page a TechArticle dated from the content, not the build", () => {
    for (const lang of ["en", "id"] as const) {
      const nodes = graphOf(pageGraph(lang, "docs"))
      const art = typed(nodes, "TechArticle")
      expect(art.headline).toBe(DOCS[lang].hero.title)
      expect(art.dateModified).toBe(CONTENT_MODIFIED.docs)
      expect(art.inLanguage).toBe(lang)
      expect((art.about as Node)["@id"]).toBe(SOFTWARE)
    }
  })

  it("carries no graph for the states board or a page-less layout", () => {
    expect(pageGraph("en", "states")).toBeNull()
    expect(pageGraph("en", null)).toBeNull()
  })
})
