import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { hasColumns } from "../components/site/terminal"
import { AGENT_BLUE, AGENT_RED, AGENT_RED_SHORT, BLUE_CHECK, BLUE_HELP, RED_QUESTION, SCHEMA_COMING_SOON, textOf } from "../lib/site/output"
import { ALL_PAGES, renderPage } from "./pages"

// Seen: at 500 px the long lines of a terminal wrapped and the help table lost its columns.
describe("a terminal block", () => {
  it("knows output in columns from a sentence or a JSON answer", () => {
    for (const block of [BLUE_CHECK, BLUE_HELP, SCHEMA_COMING_SOON]) expect(hasColumns(block)).toBe(true)
    for (const block of [AGENT_BLUE, AGENT_RED, AGENT_RED_SHORT, RED_QUESTION]) expect(hasColumns(block)).toBe(false)
  })

  it("lets every fix wrap, and nothing else", () => {
    for (const lang of ["en", "id"] as const) {
      const html = renderPage("index", lang)
      const sentences = [...html.matchAll(/<span class="[^"]*\bsentence">([^<]*)</g)].map(([, t]) => t)
      expect(sentences, lang).toHaveLength(BLUE_CHECK.filter((l) => textOf(l).trimStart().startsWith("fix: ")).length)
      expect(sentences.length, lang).toBeGreaterThan(0)
      for (const s of sentences) expect(s, lang).toMatch(/^fix: /)
    }
    for (const l of BLUE_CHECK) if (textOf(l).includes("fix: ")) expect(textOf(l)).toMatch(/^ {9}fix: /)
  })

  it("has a name, and takes focus where it scrolls", () => {
    let scrolling = 0
    for (const [page, lang, html] of ALL_PAGES) {
      for (const [tag] of html.matchAll(/<pre\b[^>]*>/g)) {
        expect(tag, `${page}/${lang}`).toMatch(/role="group" aria-label="[^"]+"/)
        expect(tag.includes('tabindex="0"'), `${page}/${lang}: ${tag}`).toBe(tag.includes('class="columns"'))
        if (tag.includes('class="columns"')) scrolling++
      }
    }
    // the check and the coming-soon list on the home page, the help on the docs page, in two languages
    expect(scrolling).toBe(6)
  })

  it("keeps its columns and scrolls in its own box", () => {
    const css = readFileSync("app/globals.css", "utf8").replace(/\s+/g, " ")
    expect(css).toMatch(/\.term pre\.columns \{ white-space: pre;[^}]*overflow-x: auto;/)
  })
})
