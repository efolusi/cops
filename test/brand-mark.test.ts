import { readFileSync } from "node:fs"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { BrandMark, BoxMark, MARK_PATH, MARK_VIEWBOX, BOX_PATH, BOX_MARK_PATH } from "../components/shared/brand-mark"
import { OgCard } from "../lib/site/og-card"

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

  it("the plain mark is one shape inked by currentColor, for the footer and the docs", () => {
    const markup = renderToStaticMarkup(createElement(BrandMark, { size: 24 }))
    expect(markup).toContain(`d="${MARK_PATH}"`)
    expect(markup).toContain('fill="currentColor"')
    // four closed shapes: the cap outline, the brim band, the star and the strap band
    expect(MARK_VIEWBOX).toBe("0 0 64 64")
    expect(MARK_PATH.match(/Z/g)).toHaveLength(4)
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
