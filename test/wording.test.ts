import { describe, expect, it } from "vitest"
import { ALL_PAGES, renderNotFound } from "./pages"

// The paid plans are not built, so they show "Coming soon" / "Segera hadir" with no number. A page must never
// label a price as a sample or an example: that read as a real offer at a made-up price. This scans the text a
// reader sees (every tag removed), so the `sample` identifier in the code does not trip it. Seen before this
// check: the Pro and Team cards showed "$12"/"$20" under a "Sample price"/"Harga contoh" badge, and the hero note
// and an FAQ called the prices samples.
const BANNED: RegExp[] = [/sample price/i, /example price/i, /contoh harga/i, /harga contoh/i]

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

describe("prices on every page", () => {
  const all: [string, string][] = [...ALL_PAGES.map(([page, lang, html]) => [`${page} (${lang})`, html] as [string, string]), ["404", renderNotFound()]]

  for (const [where, html] of all) {
    it(`labels no price as a sample or an example on ${where}`, () => {
      const text = visibleText(html)
      const hits = BANNED.filter((re) => re.test(text)).map((re) => re.source)
      expect(hits, `${where}: ${hits.join(", ")}`).toEqual([])
    })
  }

  it("shows no made-up Pro or Team price number", () => {
    const pricing = ALL_PAGES.filter(([page]) => page === "pricing")
    for (const [, lang, html] of pricing) {
      const text = visibleText(html)
      expect(text, `pricing (${lang}) still names a price`).not.toMatch(/\$\s?(12|20)\b/)
    }
  })

  it("shows the paid plans as coming soon in each language", () => {
    const en = ALL_PAGES.find(([page, lang]) => page === "pricing" && lang === "en")![2]
    const id = ALL_PAGES.find(([page, lang]) => page === "pricing" && lang === "id")![2]
    expect(visibleText(en)).toContain("Coming soon")
    expect(visibleText(id)).toContain("Segera hadir")
  })
})
