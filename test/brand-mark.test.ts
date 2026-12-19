import { readFileSync } from "node:fs"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { BrandMark, MARK_PATH, MARK_VIEWBOX } from "../components/shared/brand-mark"
import { OgCard } from "../lib/landing/og-card"

// One mark, drawn once. The component, the favicon and the social card must be the same shape.
describe("the cops mark", () => {
  const icon = readFileSync("app/icon.svg", "utf8")

  it("is the same path in the page, the favicon and the social card", () => {
    expect(/<path[^>]* d="([^"]+)"/.exec(icon)?.[1]).toBe(MARK_PATH)
    expect(renderToStaticMarkup(createElement(BrandMark, { size: 24 }))).toContain(`d="${MARK_PATH}"`)
    expect(renderToStaticMarkup(createElement(OgCard, { lang: "en" }))).toContain(`d="${MARK_PATH}"`)
  })

  it("is one colour in the family's 64 x 64 box, with the prompt cut out of the shield", () => {
    expect(MARK_VIEWBOX).toBe("0 0 64 64")
    expect(icon).toContain('viewBox="0 0 64 64"')
    expect(icon).toContain('fill-rule="evenodd"')
    // Three closed shapes: the shield, the chevron and the underscore of the prompt.
    expect(MARK_PATH.match(/Z/g)).toHaveLength(3)
    // The ink of the other product marks of efolusi/efolusi, and cream for a dark device.
    expect(icon).toContain("#2C1709")
    expect(icon).toContain("#F8F4E6")
  })

  it("is decorative: the name next to it says what it is", () => {
    const markup = renderToStaticMarkup(createElement(BrandMark, { size: 20 }))
    expect(markup).toContain('aria-hidden="true"')
    expect(markup).toContain('focusable="false"')
    expect(markup).not.toContain("<title")
  })
})
