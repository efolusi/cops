import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { describe, expect, it } from "vitest"
import { siteViewport } from "../lib/site/metadata"

// The page is hand-written CSS on Meridian's tokens: a token name that the installed Meridian does
// not define renders as nothing, without an error. These tests read the installed package, so a
// later bump that renames or drops a token, or changes a value the page copies, fails here.
const require = createRequire(import.meta.url)
const meridian = dirname(require.resolve("@efolusi/meridian/package.json"))
const tokens = ["colors", "effects", "typography", "spacing", "base"]
  .map((name) => readFileSync(join(meridian, "tokens", `${name}.css`), "utf8"))
  .join("\n")
const globals = readFileSync("app/globals.css", "utf8")
const PAGE_SHEETS = ["index", "inner", "states"].map((n) => [`components/site/pages/${n}.css`, readFileSync(`components/site/pages/${n}.css`, "utf8")] as const)
const sheets = [["app/globals.css", globals] as const, ...PAGE_SHEETS]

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
    const known = new Set([...defined(tokens), ...sheets.flatMap(([, source]) => [...defined(source)])])
    for (const [file, source] of sheets) {
      for (const [, name] of source.matchAll(/var\((--[a-z0-9-]+)/g)) expect(known.has(name), `${file} reads ${name}`).toBe(true)
    }
  })

  it("include no motion name that Meridian renamed", () => {
    for (const [, source] of sheets) expect(source).not.toMatch(/--ease-out\b|--ease-in-out\b|--ease-spring\b|--dur-med\b/)
  })
})

describe("the dark theme without JavaScript", () => {
  // Meridian follows the device's dark theme when nothing has set data-theme (no JavaScript). Every
  // dark value of the site's own must follow it the same way, or that visitor gets Meridian's dark
  // page with the site's light colours on it.
  const query = "(prefers-color-scheme: dark)"
  /** Every rule of a sheet as its selectors and its declarations, comments left out. */
  const rules = (css: string) =>
    [...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selectors, body]) => ({
      selectors: selectors.split(",").map((one) => one.replace(/\s+/g, " ").trim()),
      declarations: body.split(";").map((d) => d.replace(/\s+/g, " ").trim()).filter(Boolean),
    }))
  const dark = '[data-theme="dark"]'
  const twin = (selector: string) =>
    selector.replace(`:root${dark}`, ':root:not([data-theme="light"])').replace(dark, ':root:not([data-theme="light"])')

  for (const [file, source] of [["app/globals.css", globals]] as const) {
    it(`repeats every dark rule of ${file} for a device in dark`, () => {
      // Every selector that names the dark theme counts, alone, in a list, or written with :root.
      const darkRules = rules(source).filter((rule) => rule.selectors.some((one) => one.includes(dark)))
      expect(darkRules.length).toBeGreaterThan(0)
      const noScript = rules(media(source, query))
      for (const rule of darkRules) {
        for (const selector of rule.selectors.filter((one) => one.includes(dark))) {
          const copy = noScript.find((other) => other.selectors.includes(twin(selector)))
          expect(copy, `${selector} has no twin under @media ${query}`).toBeDefined()
          expect(copy!.declarations, selector).toEqual(rule.declarations)
        }
      }
    })
  }
})

describe("the colours the site copies by hand", () => {
  it("give the browser bar the colour of the page in each theme", () => {
    const light = block(tokens, ":root, [data-theme=\"light\"]")
    const dark = block(tokens, '[data-theme="dark"]')
    const colours = Object.fromEntries((siteViewport.themeColor as { media: string; color: string }[]).map((t) => [t.media, t.color]))
    expect(light.get("--surface-page")).toBe("var(--sand-25)")
    expect(colours["(prefers-color-scheme: light)"].toUpperCase()).toBe(light.get("--sand-25")?.toUpperCase())
    expect(colours["(prefers-color-scheme: dark)"].toUpperCase()).toBe(dark.get("--surface-page")?.toUpperCase())
  })
})

describe("the theme switch without JavaScript", () => {
  // Nothing sets data-theme without JavaScript, and the switch cannot switch then: it stays out of sight until
  // the theme script has run, so it never names a theme the page does not show.
  it("is hidden until the theme is set", () => {
    expect(readFileSync("components/site/header.tsx", "utf8")).toMatch(/className="[^"]*\bicon-btn\b[^"]*\btheme-btn\b[^"]*\bhide-s\b[^"]*"/)
    expect(globals.replace(/\s+/g, " ")).toContain("html:not([data-theme]) .theme-btn { visibility: hidden; }")
  })
})
