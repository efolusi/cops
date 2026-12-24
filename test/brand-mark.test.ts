import { readFileSync } from "node:fs"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { BrandMark, BoxMark, MARK_PATH, MARK_VIEWBOX, BOX_PATH, BOX_MARK_PATH } from "../components/shared/brand-mark"
import { OgCard } from "../lib/site/og-card"
import { scene, SCENE_NAMES } from "../lib/site/art"

// The cops mark, copied from the brand set (efolusi/efolusi, brand/logos/cops*.svg), in two forms:
// the box (header, tab, share) and the plain mark (footer, docs). The component, the favicon and the social
// card must draw the same shapes.
describe("the cops mark", () => {
  const icon = readFileSync("public/icon.svg", "utf8")

  it("the browser tab is the box form: the blue container and the cap, from the brand set", () => {
    expect(icon).toContain('viewBox="0 0 64 64"')
    expect(icon).toContain(BOX_PATH)
    expect(icon).toContain(BOX_MARK_PATH)
    // the box colours, light with a dark-mode switch inside the SVG
    expect(icon).toContain("#1F5FA8")
    expect(icon).toContain("#6FA8E6")
  })

  it("the plain mark is one shape in its own brand blue (class cops-mark), for the footer and the docs", () => {
    const markup = renderToStaticMarkup(createElement(BrandMark, { size: 24 }))
    expect(markup).toContain(`d="${MARK_PATH}"`)
    // the no-box mark is the brand blue, not the brown page ink: it carries the class, never fill=currentColor
    expect(markup).toContain('class="cops-mark"')
    expect(markup).not.toContain('fill="currentColor"')
    // four closed shapes: the cap outline, the brim band, the star and the strap band
    expect(MARK_VIEWBOX).toBe("0 0 64 64")
    expect(MARK_PATH.match(/Z/g)).toHaveLength(4)
  })

  it("the isometric pictures draw the cap mark, not the old >_ shield", () => {
    // The old shield had these two straight-line subpaths (the chevron and the underscore); the cap has neither.
    const OLD_CHEVRON = "M23.2 23.6L25.6 21.2L36.6 32.2"
    const OLD_UNDERSCORE = "M38.2 38.5H45.8"
    // Every scene that carries a mark uses MARK_PATH's cap outline (its first, distinctive subpath).
    const CAP_HEAD = MARK_PATH.slice(0, 24)
    let withMark = 0
    for (const name of SCENE_NAMES) {
      for (const lang of ["en", "id"] as const) {
        const svg = scene(name, lang)
        expect(svg).not.toContain(OLD_CHEVRON)
        expect(svg).not.toContain(OLD_UNDERSCORE)
        if (svg.includes(CAP_HEAD)) withMark++
      }
    }
    expect(withMark, "at least one scene draws the cap mark").toBeGreaterThan(0)
  })

  it("the box mark draws the container and the cap, coloured by theme classes, and the share card uses it", () => {
    const markup = renderToStaticMarkup(createElement(BoxMark, { size: 28 }))
    expect(markup).toContain(`d="${BOX_PATH}"`)
    expect(markup).toContain(`d="${BOX_MARK_PATH}"`)
    expect(markup).toContain('class="cops-box"')
    expect(markup).toContain('class="cops-fg"')
    // the social card draws the same cap, at build time with fixed fills
    expect(renderToStaticMarkup(createElement(OgCard, { lang: "en" }))).toContain(`d="${BOX_MARK_PATH}"`)
  })

  it("is decorative: the name next to it says what it is", () => {
    for (const el of [createElement(BrandMark, { size: 20 }), createElement(BoxMark, { size: 20 })]) {
      const markup = renderToStaticMarkup(el)
      expect(markup).toContain('aria-hidden="true"')
      expect(markup).toContain('focusable="false"')
      expect(markup).not.toContain("<title")
    }
  })
})
