import { describe, expect, it } from "vitest"
import { INDEX } from "../lib/site/copy/index"
// @ts-ignore -- a plain Node script; its types come from its JSDoc.
import { decode, pageMarkdown, pagesOf, toMarkdown } from "../scripts/markdown.mjs"
import { ALL_PAGES } from "./pages"

// The Markdown copy of a page, made from its own markup (scripts/markdown.mjs).
const md = (html: string): string => toMarkdown(html, "https://cops.efolusi.com/en/docs")
const SITE = ALL_PAGES.filter(([page]) => page !== "states").map(([page, lang, html]) => [`${page}/${lang}`, /<main\b[\s\S]*<\/main>/.exec(html)![0]] as const)

describe("the Markdown of a piece of a page", () => {
  it("writes headings, text and links, each link with its full address", () => {
    expect(md('<h1 class="a">Get <code>cops</code></h1><p>Read <a href="/en/pricing">the prices</a>, or <a href="#first"><strong>start</strong></a>.</p>')).toBe(
      "# Get `cops`\n\nRead [the prices](https://cops.efolusi.com/en/pricing), or [**start**](https://cops.efolusi.com/en/docs#first).",
    )
  })

  it("keeps a command and a terminal as they are", () => {
    expect(md('<div class="quiet"><span class="p" aria-hidden="true">$</span><code>curl <span class="nb">--proto</span> https:/<wbr/>x</code><button>Copy</button></div>')).toBe("`curl --proto https:/x`")
    expect(md('<pre tabindex="0"><span class="c">a</span>  &quot;*&quot;\n  b &lt;c&gt;</pre>')).toBe('```\na  "*"\n  b <c>\n```')
  })

  it("writes a card that is one link as its heading, its text and the link", () => {
    expect(md('<a class="card" href="https://github.com/x"><h3>Gate</h3><p>What fails.</p><span class="go">Read it</span></a>')).toBe("### Gate\n\nWhat fails.\n\n[Read it](https://github.com/x)")
  })

  it("writes a table whose rows are all as wide as the widest cell says", () => {
    expect(md('<table><thead><tr><th colspan="2">Report</th></tr></thead><tbody><tr><th>Where</th><td>a|b</td></tr></tbody></table>')).toBe("| Report |  |\n| --- | --- |\n| Where | a\\|b |")
  })

  it("keeps a badge in brackets, and leaves out pictures, the cards on them and what a screen reader does not hear", () => {
    expect(md('<h3>Pro</h3><span class="badge badge-soon">Coming soon</span>')).toBe("### Pro\n\n(Coming soon)")
    expect(md('<svg role="img"><text>x</text></svg><div class="float f-gate"><p>x</p></div><ul aria-hidden="true"><li>x</li></ul><p>text</p>')).toBe("text")
  })

  it("stops on markup it cannot read, rather than write half a page", () => {
    expect(() => md("<p><b>a</p>")).toThrow("</p> closes <b>")
  })
})

describe("the Markdown copy of a page", () => {
  it("has the title and the description above the text of its main part", () => {
    const head = '<head><title>Prices &amp; plans</title><meta name="description" content="What it costs."/><link rel="canonical" href="https://cops.efolusi.com/en/pricing"/></head>'
    expect(pageMarkdown(`<html>${head}<body><header>Menu</header><main id="main"><h1>Pricing</h1></main><footer>Foot</footer></body></html>`)).toBe(
      '---\ntitle: "Prices & plans"\ndescription: "What it costs."\n---\n\n# Pricing\n',
    )
  })

  it("is made of every page, and not of a 404, the board of states or a file", () => {
    const routes = Object.fromEntries(["/en", "/en/docs", "/en/states", "/id", "/id/missing", "/_not-found", "/llms.txt"].map((r) => [r, {}]))
    expect(pagesOf({ routes })).toEqual(["/en", "/en/docs", "/id"])
  })

  it.each(SITE)("of %s starts with its h1, holds every heading and no markup", (_name, main) => {
    const text = md(main)
    const prose = text.replace(/```[\s\S]*?```/g, "")
    expect(text).toMatch(/^# \S/)
    // the steps of the download page are a numbered list whose items start with a heading
    expect(prose.match(/^(?:\d+\. )?#{1,6} \S/gm)).toHaveLength(main.match(/<h[1-6]\b/g)!.length)
    expect(text.match(/^```$/gm) ?? []).toHaveLength(2 * (main.match(/<pre\b/g) ?? []).length)
    expect(prose).not.toMatch(/<\/?(a|b|code|div|li|p|span|svg|ul)\b/)
    expect(prose).not.toMatch(/\]\((?!https:\/\/)/)
  })

  it.each(SITE)("of %s has every paragraph, cell, question and list a reader sees", (_name, main) => {
    const letters = (s: string) => s.replace(/[^\p{L}\p{N}]/gu, "")
    const copy = letters(md(main).replace(/\]\([^)]*\)/g, ""))
    const onPictures = [INDEX.en.hero.agent, INDEX.id.hero.agent]
    const shown = [...main.matchAll(/<(p|td|th|summary|pre)\b[^>]*>([\s\S]*?)<\/\1>|<ul class="(?:ticks|rows|rule-list)[^"]*">([\s\S]*?)<\/ul>/g)]
      .map((m) => decode((m[2] ?? m[3]).replace(/<svg\b[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, "")))
      .filter((text) => !onPictures.includes(text))
    expect(shown.length).toBeGreaterThan(2)
    for (const text of shown) expect(copy).toContain(letters(text))
  })
})
