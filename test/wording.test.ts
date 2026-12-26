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

// The Indonesian word faults: the site says the word its audience says, one word per thing (words.md, settled by
// the chief 2026-12-24). None of these non-standard forms may return to the served Indonesian copy. "pemberitahuan"
// is left out on purpose: it is the standard word for a NOTICE (a privacy or licence notice), so it is not a fault
// in itself; only "pemberitahuan" used for a UI notification is wrong, and that one spot now reads "notifikasi".
const ID_WORD_FAULTS: RegExp[] = [
  /\bberkas\b/i,
  /\bmap\b/i,
  /\bbasis data\b/i,
  /\bluring\b/i,
  /\bperamban\b/i,
  /\bcadangan\b/i,
  /\bpulihkan\b/i,
  /\bpengaya\b/i,
  /\bfaktur\b/i,
  // the Indonesian copy says "command line", the word the audience says, never "baris perintah" (words.md,
  // owner's rule 2026-12-26). The footer licence line uses it too.
  /\bbaris perintah\b/i,
]

describe("the Indonesian copy uses the standard word for each thing", () => {
  for (const [page, lang, html] of ALL_PAGES.filter(([, lang]) => lang === "id")) {
    it(`uses no non-standard word on ${page} (${lang})`, () => {
      const text = visibleText(html)
      const hits = ID_WORD_FAULTS.filter((re) => re.test(text)).map((re) => re.source)
      expect(hits, `${page} (${lang}): ${hits.join(", ")}`).toEqual([])
    })
  }
})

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
