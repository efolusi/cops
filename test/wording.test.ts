import { describe, expect, it } from "vitest"
import { ALL_PAGES, renderNotFound } from "./pages"

// "Coming soon" (English) and "Segera hadir" (Indonesian) are the only words the site uses for a check or a plan
// that is not built yet. None of the words below may show on any page, in either language: the hedging words make
// an established product read as unfinished, and a price labelled a sample or an example reads as a real offer at
// a made-up price. This scans the text a reader sees (every tag removed), so the `sample` identifier in the code
// does not trip it. Seen before this check: a section and a footer link named "Roadmap"/"Peta jalan" and the home
// section titled "The cops roadmap"; and the Pro and Team cards showing "$12"/"$20" under a "Sample price" badge.
const BANNED: RegExp[] = [
  /\bplanned\b/i,
  /\bin testing\b/i,
  /\bno date\b/i,
  /\bnot yet\b/i,
  /\bearly\b/i,
  /\bpreview\b/i,
  /\bbeta\b/i,
  /\broadmap\b/i,
  /\bdirencanakan\b/i,
  /\bsedang diuji\b/i,
  /\bbelum ada tanggal\b/i,
  /\bpeta jalan\b/i,
  /sample price/i,
  /example price/i,
  /contoh harga/i,
  /harga contoh/i,
]

/** The text a reader sees: every tag removed, the common entities decoded, whitespace collapsed. */
function visibleText(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim()
}

describe("the words on every page", () => {
  const all: [string, string][] = [...ALL_PAGES.map(([page, lang, html]) => [`${page} (${lang})`, html] as [string, string]), ["404", renderNotFound()]]

  for (const [where, html] of all) {
    it(`uses no hedging word and no sample price on ${where}`, () => {
      const text = visibleText(html)
      const hits = BANNED.filter((re) => re.test(text)).map((re) => re.source)
      expect(hits, `${where}: ${hits.join(", ")}`).toEqual([])
    })
  }

  it("shows no made-up Pro or Team price number", () => {
    // Any dollar amount other than the free plan's $0 is a made-up price. The shell prompt "$" is never followed by
    // a digit, so it does not trip this.
    for (const [, lang, html] of ALL_PAGES.filter(([page]) => page === "pricing")) {
      const prices = (visibleText(html).match(/\$\s?\d[\d.,]*/g) ?? []).map((p) => p.replace(/\s/g, ""))
      const paid = prices.filter((p) => p !== "$0")
      expect(paid, `pricing (${lang}) names a price: ${paid.join(", ")}`).toEqual([])
    }
  })

  it("still says 'Coming soon' or 'Segera hadir' where a check or a plan is not built yet", () => {
    // The roadmap words and the paid-plan prices were renamed to these; prove the allowed word is present on the
    // home page (the renamed section) and the pricing page (the Pro and Team cards), so the renames did not drop it.
    for (const page of ["index", "pricing"] as const) {
      const en = ALL_PAGES.find(([p, lang]) => p === page && lang === "en")![2]
      const id = ALL_PAGES.find(([p, lang]) => p === page && lang === "id")![2]
      expect(visibleText(en), `${page} (en)`).toContain("Coming soon")
      expect(visibleText(id), `${page} (id)`).toContain("Segera hadir")
    }
  })
})
