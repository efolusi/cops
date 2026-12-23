import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { DOCS } from "../lib/site/copy/docs"
import { INDEX } from "../lib/site/copy/index"
import { COMMON, LANGS } from "../lib/site/i18n"

// What the site does for a person who asked for less motion, whose browser refuses the clipboard, or who runs no
// script. The stylesheets are read as text: each rule is the whole of the behaviour.
const globals = readFileSync("app/globals.css", "utf8")
const inner = readFileSync("components/site/pages/inner.css", "utf8")
const flat = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ")

/** The parts of a sheet outside every @media block that names `query`. */
function outside(css: string, query: string): string {
  let out = ""
  let i = 0
  const src = flat(css)
  while (i < src.length) {
    const at = src.indexOf(`@media ${query}`, i)
    const next = at < 0 ? src.length : at
    out += src.slice(i, next)
    if (at < 0) break
    let depth = 0
    let j = src.indexOf("{", at)
    for (; j < src.length; j++) {
      if (src[j] === "{") depth++
      if (src[j] === "}" && --depth === 0) break
    }
    i = j + 1
  }
  return out
}

describe("less motion", () => {
  it("moves a linked card and its arrow on hover only for a person who has not asked for less motion", () => {
    for (const [name, css] of [["app/globals.css", globals], ["components/site/pages/inner.css", inner]] as const) {
      const rest = outside(outside(css, "(hover: hover) and (prefers-reduced-motion: no-preference)"), "(prefers-reduced-motion: no-preference)")
      expect(rest, name).not.toMatch(/a\.card:hover[^{]*\{[^}]*transform/)
      expect(rest, name).not.toMatch(/a\.card:hover \.go \.i \{[^}]*transform/)
    }
    expect(flat(globals)).toMatch(/@media \(hover: hover\) and \(prefers-reduced-motion: no-preference\) \{[^@]*a\.card:hover, \.card\.lift:hover \{ transform: translateY\(-2px\); \}/)
  })
})

describe("a clipboard the browser refuses", () => {
  it("shows a cross and words on the button, in both languages, besides the line a screen reader hears", () => {
    for (const lang of LANGS) {
      expect(COMMON[lang].notCopied.length, lang).toBeGreaterThan(3)
      expect(COMMON[lang].copyFailed.length, lang).toBeGreaterThan(COMMON[lang].notCopied.length)
    }
    const button = readFileSync("components/site/copy-button.tsx", "utf8")
    expect(button).toContain('data-failed={state === "failed" ? "" : undefined}')
    expect(button).toMatch(/<span className="fail">[\s\S]*name="x"[\s\S]*\{t\.notCopied\}/)
    expect(flat(globals)).toMatch(/\.cpy\[data-failed\] \.fail \{ display: inline-flex;/)
  })
})

describe("no script", () => {
  it("does not show the phone menu button, which only a script can open", () => {
    // The theme script sets data-theme before the first paint; without it there is no script at all.
    expect(flat(globals)).toContain("html:not([data-theme]) .menu-btn { display: none; }")
  })
})

describe("words that say one thing", () => {
  it("says package files, not lockfiles, where the page counts eight package managers: Maven's pom.xml is no lockfile", () => {
    expect(DOCS.en.guides.items[1][2]).toContain("the package files of eight package managers")
    expect(DOCS.id.guides.items[1][2]).toContain("berkas paket delapan pengelola paket")
    for (const lang of ["en", "id"] as const) expect(DOCS[lang].guides.items[1][2], lang).not.toMatch(/lockfiles? (of )?(eight|delapan)/)
  })

  it("calls an exit code one name in each language on the home page", () => {
    expect(INDEX.id.agents.points[1]).toMatch(/^Kode keluar 6 /)
    expect(INDEX.id.check.notes[2][1]).toMatch(/^Kode keluar 9 /)
  })
})
