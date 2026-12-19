import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

// The unit suite has no browser, so it cannot measure a button or a line. The fit was measured in
// headless Chromium at 320, 360, 390 and 1280 px in both languages (see the review text of the
// change); these tests pin the rules that make it fit, so none is dropped by accident.
const css = readFileSync("components/features/landing/landing.css", "utf8")
const globals = readFileSync("app/globals.css", "utf8")

/** The text between the braces of `@media (max-width: <px>px) { ... }`. */
function mediaBlock(source: string, query: string): string {
  const start = source.indexOf(`@media ${query} {`)
  expect(start, `no @media ${query} block`).toBeGreaterThanOrEqual(0)
  let depth = 0
  for (let i = source.indexOf("{", start); i < source.length; i++) {
    if (source[i] === "{") depth++
    if (source[i] === "}" && --depth === 0) return source.slice(source.indexOf("{", start) + 1, i)
  }
  throw new Error("unbalanced braces")
}

/** The declarations of the first rule whose selector is exactly `selector` in a text. */
function rule(source: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  return new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`).exec(source)?.[1] ?? ""
}

describe("the call-to-action buttons on a phone", () => {
  const phone = mediaBlock(css, "(max-width: 640px)")
  const buttons = rule(phone, ".kl-hero__ctas .kl-btn")

  it("wrap their label instead of running past the column", () => {
    // `.kl` clips overflow, so a nowrap label wider than the column loses the arrow circle.
    expect(buttons).toMatch(/white-space:\s*normal/)
  })

  it("grow with the label and keep 52 px as the least", () => {
    expect(buttons).toMatch(/height:\s*auto/)
    expect(buttons).toMatch(/min-height:\s*52px/)
  })

  it("stack in one column", () => {
    expect(rule(phone, ".kl-hero__ctas")).toMatch(/flex-direction:\s*column/)
  })
})

describe("the command lines", () => {
  it("break only at spaces: a word never breaks, and the box wraps by space or scrolls", () => {
    expect(rule(css, ".kl-word")).toMatch(/white-space:\s*nowrap/)
    const code = rule(css, ".kl-code")
    expect(code).toMatch(/white-space:\s*pre-wrap/)
    expect(code).toMatch(/overflow-wrap:\s*normal/)
    expect(code).toMatch(/overflow-x:\s*auto/)
    expect(code).not.toMatch(/break-all|break-word|anywhere/)
  })

  it("hang a wrapped line under the command, not under the $ prompt", () => {
    const line = rule(css, ".kl-line")
    expect(line).toMatch(/padding-left:\s*2ch/)
    expect(line).toMatch(/text-indent:\s*-2ch/)
  })

  it("leave the prompt out of a selection", () => {
    expect(rule(css, ".kl-prompt")).toMatch(/user-select:\s*none/)
  })

  it("show a focus ring on a code box that scrolls, since it can be focused", () => {
    expect(css).toMatch(/\.kl :where\(a, button, summary, \[tabindex="0"\]\):focus-visible\s*\{[^}]*box-shadow:[^}]*focus-ring-color/)
  })
})

describe("the header on a phone", () => {
  const tablet = mediaBlock(css, "(max-width: 760px)")

  it("keeps the section links on screen, in one row under the brand and the switches", () => {
    expect(rule(tablet, ".kl-nav")).not.toMatch(/display:\s*none/)
    expect(rule(tablet, ".kl-nav")).toMatch(/flex-wrap:\s*wrap/)
    expect(rule(tablet, ".kl-nav")).toMatch(/order:\s*3/)
    expect(rule(tablet, ".kl-nav")).toMatch(/width:\s*100%/)
    // The links are plain text with 44 px of height, not chips with a border and 16 px of padding each side.
    expect(rule(css, ".kl-nav a")).toMatch(/height:\s*44px/)
    expect(rule(css, ".kl-nav a")).not.toMatch(/border:/)
    expect(rule(tablet, ".kl-nav a")).toMatch(/padding:\s*0 10px/)
  })

  it("stops being sticky, so the header does not hold a part of the screen", () => {
    expect(rule(tablet, ".kl-header")).toMatch(/position:\s*static/)
    expect(rule(css, ".kl-header")).toMatch(/position:\s*sticky/)
  })

  it("leaves a section clear of the sticky header when a link jumps to it", () => {
    expect(rule(css, ".kl-sec")).toMatch(/scroll-margin-top:\s*var\(--kl-nav-h\)/)
  })
})

describe("the output on a narrow screen", () => {
  it("keeps the columns of a wrapped line: a finding hangs under its kind, a note under its text", () => {
    expect(rule(css, ".kl-out--head")).toMatch(/padding-left:\s*9ch/)
    expect(rule(css, ".kl-out--head")).toMatch(/text-indent:\s*-9ch/)
    expect(rule(css, ".kl-out--in")).toMatch(/padding-left:\s*9ch/)
    expect(rule(css, ".kl-out--note")).toMatch(/padding-left:\s*6ch/)
    expect(rule(css, ".kl-out--note")).toMatch(/text-indent:\s*-6ch/)
  })

  it("breaks a line of JSON anywhere inside its own box, and never widens the page", () => {
    expect(css).toMatch(/\.kl-out--json, \.kl-out--json \.kl-word \{[^}]*overflow-wrap:\s*anywhere/)
    expect(rule(css, ".kl-term")).toMatch(/overflow:\s*hidden/)
    expect(rule(css, ".kl-term")).toMatch(/min-width:\s*0/)
  })

  it("uses the fixed code surface of Meridian and its ink ladder, and only those colours", () => {
    expect(rule(css, ".kl-term")).toMatch(/background:\s*var\(--surface-code\)/)
    expect(css).toMatch(/\.kl-t-bad \{ color: var\(--danger-on-dark\)/)
    expect(css).toMatch(/\.kl-t-ok \{ color: var\(--success-on-dark\)/)
    // The faintest step of the ladder is for timestamps: it does not reach 4.5:1, so no text uses it.
    expect(css).not.toContain("--code-ink-faint")
  })

  it("has a ring that shows on the dark code surface", () => {
    expect(css).toMatch(/\.kl-term :where\(a, button\):focus-visible \{\s*box-shadow: 0 0 0 2px var\(--surface-code\), 0 0 0 4px var\(--brand-300\)/)
    expect(css).toMatch(/\.kl-term \.kl-code:focus-visible \{ box-shadow: inset 0 0 0 2px var\(--brand-300\)/)
  })
})

describe("the copy button", () => {
  it("is 32 px high with a hit area that reaches 44 px, and shows a cursor that says it can be pressed", () => {
    expect(rule(css, ".kl-copybtn")).toMatch(/height:\s*32px/)
    expect(rule(css, ".kl-copybtn")).toMatch(/cursor:\s*pointer/)
    const area = /\.kl-copybtn::after \{[^}]*inset:\s*(-?\d+)px (-?\d+)px/.exec(css)
    expect(area, "no hit area").not.toBeNull()
    expect(32 + 2 * Math.abs(Number(area![1]))).toBeGreaterThanOrEqual(44)
  })

  it("has a hover and a pressed state, and a state for what was copied that is not colour alone", () => {
    expect(css).toMatch(/\.kl-copybtn:hover \{/)
    expect(css).toMatch(/\.kl-copybtn:active \{/)
    expect(css).toMatch(/\.kl-copybtn\[data-state="done"\] \{/)
  })

  it("has text for assistive technology only, clipped and not hidden from it", () => {
    const sr = rule(globals, ".kl-sr")
    expect(sr).toMatch(/clip:\s*rect\(0 0 0 0\)/)
    expect(sr).not.toMatch(/display:\s*none|visibility:\s*hidden/)
  })
})

describe("the sections", () => {
  it("stack in one column below 1020 px, the four checks too", () => {
    const narrow = mediaBlock(css, "(max-width: 1020px)")
    for (const name of [".kl-checks__list", ".kl-teams", ".kl-program", ".kl-limits__top", ".kl-band__grid"]) expect(narrow).toContain(name)
    expect(rule(css, ".kl-checks__list")).toMatch(/repeat\(2, minmax\(0, 1fr\)\)/)
  })

  it("gives the blue team a solid panel and the red team a dashed one, in tokens that exist", () => {
    expect(rule(css, ".kl-team--blue")).toMatch(/border:\s*1px solid/)
    expect(rule(css, ".kl-team--red")).toMatch(/border:\s*1\.5px dashed var\(--kl-red\)/)
    expect(css).toContain("--kl-red: var(--danger-600)")
    expect(css).toContain("--kl-blue: var(--brand-800)")
  })

  it("sets the statement of the limits larger than the title of its section", () => {
    expect(css).toMatch(/\.kl-limits__text \.kl-statement \{[^}]*font-size:\s*clamp\(28px, 3\.3vw, 44px\)/)
  })
})

describe("focus, motion and the skip link", () => {
  it("never removes the outline without a replacement ring", () => {
    for (const source of [css, globals]) {
      for (const m of source.matchAll(/([^{}]*)\{([^}]*outline:\s*none[^}]*)\}/g)) {
        // <main> takes focus only from the skip link (tabindex -1) and is not a stop of the Tab key, so it
        // shows no ring, as in every page of the family. Every other rule that drops the outline names its ring.
        if (m[1].trim() === ".kl-main") continue
        expect(m[2], m[1].trim()).toMatch(/box-shadow:[^;]*focus-ring-color/)
      }
    }
  })

  it("keeps smooth scrolling for people who have not asked for less motion only", () => {
    expect(globals).toMatch(/@media \(prefers-reduced-motion: no-preference\)\s*\{\s*html\s*\{\s*scroll-behavior:\s*smooth/)
    expect(globals.replace(/@media \(prefers-reduced-motion: no-preference\)[\s\S]*?\n\}\n/, "")).not.toContain("scroll-behavior")
  })

  it("has no motion that loops, and stops the transitions when asked to", () => {
    expect(css).not.toMatch(/animation|@keyframes/)
    expect(mediaBlock(css, "(prefers-reduced-motion: reduce)")).toMatch(/transition:\s*none/)
    expect(mediaBlock(css, "(prefers-reduced-motion: reduce)")).toContain(".kl-copybtn")
  })

  it("clips the skip link until it has focus, and then shows it", () => {
    expect(rule(globals, ".kl-skip")).toMatch(/clip:\s*rect\(0 0 0 0\)/)
    expect(rule(globals, ".kl-skip:focus")).toMatch(/position:\s*fixed/)
    expect(rule(globals, ".kl-skip:focus")).toMatch(/min-height:\s*44px/)
  })

  it("flips the ink of the mark with the theme", () => {
    expect(rule(globals, ":root")).toContain("--logo-mark: var(--brand-800)")
    expect(rule(globals, '[data-theme="dark"]')).toContain("--logo-mark: var(--brand-300)")
  })
})
