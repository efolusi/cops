/**
 * The structured data every page carries, built from the same copy the page renders, so it can never say
 * something the page does not. One shape for every Efolusi site (work/business/efolusi/efolusi/tools/
 * search-json-ld-note.md):
 *
 * - Home: Organization reference, WebSite, SoftwareApplication, the Person who holds the command line, and a
 *   FAQPage made from the questions the home page already shows.
 * - Any inner page: a BreadcrumbList.
 * - The docs page: a BreadcrumbList and a TechArticle with dateModified from the content's git date.
 *
 * HOLDER RULE: cops is an open-source command line, so the SoftwareApplication author, copyrightHolder and
 * publisher are all the Person; the WebSite publisher stays the Organization (the note's holder table, CLI row).
 * Only facts the pages show: no rating, review, award or user number.
 */
import { CONTENT_MODIFIED } from "./content-dates"
import { EFOLUSI_ORIGIN, HOLDER_ID, LICENSE_URL, ORG_ID, REPO_URL, SITE_ORIGIN } from "@/lib/addresses"
import { COPS_VERSION, COMMON, pathOf, type Lang, type Page } from "@/lib/site/i18n"
import { INDEX } from "@/lib/site/copy/index"
import { DOCS } from "@/lib/site/copy/docs"
import { LOGO } from "@/lib/site/copy/logo"

const SITE = SITE_ORIGIN
const WEBSITE_ID = `${SITE}/#website`
const SOFTWARE_ID = `${SITE}/#software`
const HOLDER_NAME = "Sugeng Agung Suganda"

/** The short Organization reference every page points back to; the full record lives on efolusi.com. */
const orgRef = {
  "@type": "Organization",
  "@id": ORG_ID,
  name: "Efolusi",
  legalName: "PT Efolusi Dunia Teknologi",
  url: EFOLUSI_ORIGIN,
}

/** The name a crumb shows for a page: the short word the navigation uses. */
function crumbName(lang: Lang, page: Exclude<Page, "index" | "states">): string {
  const c = COMMON[lang]
  switch (page) {
    case "security":
      return c.nav.security
    case "compare":
      return c.nav.compare
    case "pricing":
      return c.nav.pricing
    case "docs":
      return c.nav.docs
    case "download":
      return c.download
    case "logo":
      return LOGO[lang].meta.title
  }
}

function breadcrumb(lang: Lang, page: Exclude<Page, "index" | "states">) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Cops", item: `${SITE}${pathOf(lang, "index")}` },
      { "@type": "ListItem", position: 2, name: crumbName(lang, page), item: `${SITE}${pathOf(lang, page)}` },
    ],
  }
}

/** The home graph: the company, the site, the command line, the person who holds it, and the visible questions. */
function homeGraph(lang: Lang) {
  const t = INDEX[lang]
  return [
    orgRef,
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: SITE,
      name: "Cops",
      inLanguage: ["en", "id"],
      publisher: { "@id": ORG_ID },
    },
    {
      "@type": "SoftwareApplication",
      "@id": SOFTWARE_ID,
      name: "Cops",
      description: t.meta.description,
      url: SITE,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "macOS, Linux, Windows",
      softwareVersion: COPS_VERSION.replace(/^v/, ""),
      license: LICENSE_URL,
      sameAs: [REPO_URL],
      offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
      author: { "@id": HOLDER_ID },
      copyrightHolder: { "@id": HOLDER_ID },
      publisher: { "@id": HOLDER_ID },
    },
    { "@type": "Person", "@id": HOLDER_ID, name: HOLDER_NAME },
    {
      "@type": "FAQPage",
      mainEntity: t.faq.items.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a.replace(/`/g, "") },
      })),
    },
  ]
}

function docsGraph(lang: Lang) {
  const t = DOCS[lang]
  return [
    breadcrumb(lang, "docs"),
    {
      "@type": "TechArticle",
      headline: t.hero.title,
      description: t.meta.description,
      url: `${SITE}${pathOf(lang, "docs")}`,
      inLanguage: lang,
      dateModified: CONTENT_MODIFIED.docs,
      about: { "@id": SOFTWARE_ID },
      isPartOf: { "@id": WEBSITE_ID },
      publisher: { "@id": ORG_ID },
    },
  ]
}

/** The @graph for a page, or null for a page that carries none (the states board, or no page). */
export function pageGraph(lang: Lang, page: Page | null): object | null {
  if (!page || page === "states") return null
  if (page === "index") return { "@context": "https://schema.org", "@graph": homeGraph(lang) }
  if (page === "docs") return { "@context": "https://schema.org", "@graph": docsGraph(lang) }
  return { "@context": "https://schema.org", "@graph": [breadcrumb(lang, page)] }
}

/**
 * The JSON-LD block in the served HTML. JSON-LD is data the browser never runs, so script-src does not apply to
 * it; the `<` is escaped so a `</script>` inside a text cannot close the tag early.
 */
export function JsonLd({ lang, page }: { lang: Lang; page: Page | null }) {
  const data = pageGraph(lang, page)
  if (!data) return null
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
}
