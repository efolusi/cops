import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { ALL_PAGES } from "./pages"

// The pages whose hero enters on load: the home page and the five inner pages that render <PageHero>. The logo
// page, the states page and the 404 keep a still hero, so they are left out.
const ENTERING = new Set(["index", "security", "compare", "pricing", "docs", "download"])

// The hero heading and the hero lead are the largest paint of a page (LCP). They rise into place but are never
// hidden: the entrance changes transform only, so they count from the first frame. Seen before this check: the
// /docs lead faded in, so it painted late. These tests pin the rise-only entrance in the stylesheet and pin the
// markup that carries it, so a later edit cannot bring the fade back on either the heading or the lead.
const globals = readFileSync("app/globals.css", "utf8")
const flat = globals.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ")

/** The declarations of the first `@keyframes <name>` block, every frame joined. */
function keyframes(name: string): string {
  const start = flat.indexOf(`@keyframes ${name} {`)
  if (start < 0) return ""
  let depth = 0
  for (let i = flat.indexOf("{", start); i < flat.length; i++) {
    if (flat[i] === "{") depth++
    if (flat[i] === "}" && --depth === 0) return flat.slice(flat.indexOf("{", start) + 1, i)
  }
  return ""
}

describe("the hero entrance", () => {
  it("gives the heading and the hero lead the transform-only entrance", () => {
    // One rule names both h1.enter and p.t-lead.enter and sets animation-name: enter-rise.
    const rule = /html\.m-enter \[data-enter\] h1\.enter, html\.m-enter \[data-enter\] p\.t-lead\.enter \{ animation-name: enter-rise; \}/
    expect(flat, "the rise-only rule for the heading and the lead").toMatch(rule)
  })

  it("rises without hiding: enter-rise moves but never fades or blurs", () => {
    const body = keyframes("enter-rise")
    expect(body, "enter-rise exists").not.toBe("")
    expect(body, "enter-rise moves on the y axis").toMatch(/transform: translateY\(/)
    expect(body, "enter-rise never fades").not.toMatch(/opacity/)
    expect(body, "enter-rise never blurs").not.toMatch(/filter|blur/)
  })

  it("renders the heading and the lead of every entering hero with the enter class", () => {
    // Every entering hero: its first <h1> carries `enter`, and a `t-lead enter` paragraph carries the lead, so the
    // rise-only rule above reaches both.
    let seen = 0
    for (const [page, lang, html] of ALL_PAGES) {
      if (!ENTERING.has(page)) continue
      seen++
      const h1 = /<h1[^>]*\bclass="([^"]*)"/.exec(html)?.[1] ?? ""
      expect(h1.split(/\s+/), `${page} (${lang}): the hero heading has the enter class`).toContain("enter")
      expect(html, `${page} (${lang}): the hero lead is a t-lead enter paragraph`).toMatch(/<p class="t-lead enter"/)
    }
    expect(seen).toBe(ENTERING.size * 2)
  })
})
