import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { describe, expect, it } from "vitest"
import { siteViewport } from "../lib/landing/metadata"

// The page is hand-written CSS on Meridian's tokens: a token name that the installed Meridian does
// not define renders as nothing, without an error. These tests read the installed package, so a
// later bump that renames or drops a token, or changes a value the page copies, fails here.
const require = createRequire(import.meta.url)
const meridian = dirname(require.resolve("@efolusi/meridian/package.json"))
const tokens = ["colors", "effects", "typography", "spacing", "base"]
  .map((name) => readFileSync(join(meridian, "tokens", `${name}.css`), "utf8"))
  .join("\n")
const globals = readFileSync("app/globals.css", "utf8")
const landing = readFileSync("components/features/landing/landing.css", "utf8")

/** The names of the custom properties a stylesheet defines. */
const defined = (source: string) => new Set([...source.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]))

/** The declarations of the first block whose selector is exactly `selector`, as a map. */
function block(source: string, selector: string): Map<string, string> {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const body = new RegExp(`(?:^|[\\n{}])\\s*${escaped}\\s*\\{([^}]*)\\}`).exec(source)?.[1] ?? ""
  return new Map([...body.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]))
}

/** The text between the braces of the first `@media <query> {`. */
function media(source: string, query: string): string {
  const start = source.indexOf(`@media ${query} {`)
  if (start < 0) return ""
  let depth = 0
  for (let i = source.indexOf("{", start); i < source.length; i++) {
    if (source[i] === "{") depth++
    if (source[i] === "}" && --depth === 0) return source.slice(source.indexOf("{", start) + 1, i)
  }
  return ""
}

describe("the tokens the page reads", () => {
  it("are all defined by the installed Meridian, or by the site itself", () => {
    const known = new Set([...defined(tokens), ...defined(globals), ...defined(landing)])
    for (const [file, source] of [["app/globals.css", globals], ["landing.css", landing]] as const) {
      for (const [, name] of source.matchAll(/var\((--[a-z0-9-]+)/g)) expect(known.has(name), `${file} reads ${name}`).toBe(true)
    }
  })

  it("include no motion name that Meridian renamed", () => {
    for (const source of [globals, landing]) expect(source).not.toMatch(/--ease-out\b|--ease-in-out\b|--ease-spring\b|--dur-med\b/)
  })
})

describe("the dark theme without JavaScript", () => {
  // Meridian follows the device's dark theme when nothing has set data-theme (no JavaScript). Every
  // dark value of the site's own must follow it the same way, or that visitor gets Meridian's dark
  // page with the site's light colours on it.
  const query = "(prefers-color-scheme: dark)"
  const twin = (selector: string) => selector.replace('[data-theme="dark"]', ':root:not([data-theme="light"])')

  for (const [file, source] of [["app/globals.css", globals], ["landing.css", landing]] as const) {
    it(`repeats every dark rule of ${file} for a device in dark`, () => {
      const darkRules = [...source.matchAll(/(?:^|\n)(\[data-theme="dark"\][^{]*)\{([^}]*)\}/g)]
      expect(darkRules.length).toBeGreaterThan(0)
      const noScript = media(source, query)
      const list = (body: string) => body.split(";").map((d) => d.replace(/\s+/g, " ").trim()).filter(Boolean)
      for (const [, selector, body] of darkRules) {
        const declarations = list(body)
        const copy = new RegExp(`${twin(selector.trim()).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{([^}]*)\\}`).exec(noScript)
        expect(copy, `${selector.trim()} has no twin under @media ${query}`).not.toBeNull()
        const copied = list(copy![1])
        expect(copied, selector.trim()).toEqual(declarations)
      }
    })
  }
})

describe("the colours the site copies by hand", () => {
  it("give the browser bar the colour of the page in each theme", () => {
    // Light keeps the page colour of 1.21 through --sand-50; dark is Meridian's own page.
    const light = block(tokens, ":root, [data-theme=\"light\"]")
    const dark = block(tokens, '[data-theme="dark"]')
    const sand50 = light.get("--sand-50")
    expect(block(globals, ":root").get("--kl-page")).toBe("var(--sand-50)")
    expect(dark.get("--surface-page")).toMatch(/^#[0-9A-F]{6}$/i)
    const colours = Object.fromEntries((siteViewport.themeColor as { media: string; color: string }[]).map((t) => [t.media, t.color]))
    expect(colours["(prefers-color-scheme: light)"].toUpperCase()).toBe(sand50?.toUpperCase())
    expect(colours["(prefers-color-scheme: dark)"].toUpperCase()).toBe(dark.get("--surface-page")?.toUpperCase())
  })
})
