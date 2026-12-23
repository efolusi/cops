import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"
import EnglishLayout, { metadata as englishMetadata } from "../app/(en)/layout"
import IndonesianLayout, { metadata as indonesianMetadata } from "../app/(id)/layout"
import GlobalError from "../app/global-error"
import GlobalNotFound from "../app/global-not-found"
import { ENTER_SCRIPT } from "../components/shared/root-document"
import { INDEX } from "../lib/site/copy/index"
import { COMMON } from "../lib/site/i18n"
import { THEME_SCRIPT, THEME_STORAGE_KEY } from "../lib/theme"
import { renderPage } from "./pages"

// The site has two root layouts, one per language, so every page is prerendered with the right <html lang> and
// none needs a request to find it out. A page belongs to a layout by its folder: app/(en) and app/(id).
const render = (Layout: typeof EnglishLayout) => renderToStaticMarkup(createElement(Layout, null, createElement("main", { id: "main" }, "x")))

describe("the root layouts", () => {
  it("write lang=en for the English layout", () => {
    expect(render(EnglishLayout)).toMatch(/^<html lang="en"[ >]/)
  })

  it("write lang=id for the Indonesian layout", () => {
    expect(render(IndonesianLayout)).toMatch(/^<html lang="id"[ >]/)
  })

  it("give the skip link in the language of the page, as the first link of every page", () => {
    for (const lang of ["en", "id"] as const) {
      const markup = renderPage("security", lang)
      expect(markup.indexOf("<a")).toBe(markup.indexOf(`<a class="skip" href="#main">${COMMON[lang].skip}</a>`))
      expect(markup).toContain('<main id="main" tabindex="-1"')
    }
  })

  it("describe the site in the language of the layout", () => {
    expect(englishMetadata.description).toBe(INDEX.en.meta.description)
    expect(indonesianMetadata.description).toBe(INDEX.id.meta.description)
  })

  it("write the 404 as a whole English document with the skip link and a way to the Indonesian home page", () => {
    const markup = renderToStaticMarkup(createElement(GlobalNotFound))
    expect(markup).toMatch(/^<html lang="en"[ >]/)
    expect(markup).toContain(COMMON.en.skip)
    expect(markup).toContain('<main id="main"')
    expect(markup).toMatch(/<div class="state" lang="id">[\s\S]*href="\/id"/)
  })

  it("turn off the cross-fade Meridian puts on a page change, on every whole document", () => {
    // Meridian 2.x fades every same-origin page change through its stylesheet alone; the site never faded, and
    // data-page-transition="off" on <html> is Meridian's way to keep it so.
    const documents = [
      render(EnglishLayout),
      render(IndonesianLayout),
      renderToStaticMarkup(createElement(GlobalNotFound)),
      renderToStaticMarkup(createElement(GlobalError, { error: new Error("x"), reset: () => {} })),
    ]
    for (const markup of documents) expect(markup).toMatch(/^<html [^>]*data-page-transition="off"/)
  })

  it("set the theme and the entrance before the first paint, first in the body", () => {
    for (const Layout of [EnglishLayout, IndonesianLayout]) {
      const markup = render(Layout)
      expect(markup).toMatch(/<body[^>]*><script>/)
      expect(markup).toContain(THEME_SCRIPT.slice(0, 40))
      expect(markup).toContain(ENTER_SCRIPT.slice(0, 40))
    }
  })
})

describe("the entrance script", () => {
  it("plays the entrance only for a person who has not asked for less motion", () => {
    const classes: string[] = []
    const doc = { documentElement: { classList: { add: (c: string) => classes.push(c) } } }
    new Function("window", "document", ENTER_SCRIPT)({ matchMedia: () => ({ matches: false }) }, doc)
    expect(classes).toEqual([])
    new Function("window", "document", ENTER_SCRIPT)({ matchMedia: () => ({ matches: true }) }, doc)
    expect(classes).toEqual(["m-enter"])
  })
})

describe("the theme script", () => {
  afterEach(() => vi.restoreAllMocks())

  /** Runs the script against a fake page: a stored value (or a storage that throws) and the device's theme. */
  function run(options: { stored?: string | null; throws?: boolean; dark: boolean }) {
    const attributes: Record<string, string> = {}
    const root = { setAttribute: (name: string, value: string) => void (attributes[name] = value), style: { colorScheme: "" } }
    const keys: string[] = []
    const localStorage = {
      getItem: (key: string) => {
        keys.push(key)
        if (options.throws) throw new Error("blocked")
        return options.stored ?? null
      },
    }
    const window = { matchMedia: () => ({ matches: options.dark }) }
    new Function("localStorage", "window", "document", THEME_SCRIPT)(localStorage, window, { documentElement: root })
    return { attributes, scheme: root.style.colorScheme, keys }
  }

  it("uses the stored choice over the device's, and reads the key the provider writes", () => {
    const stored = run({ stored: "light", dark: true })
    expect(stored.attributes["data-theme"]).toBe("light")
    expect(stored.scheme).toBe("light")
    expect(stored.keys).toEqual([THEME_STORAGE_KEY])
    expect(THEME_STORAGE_KEY).toBe("cops_theme")
    expect(run({ stored: "dark", dark: false }).attributes["data-theme"]).toBe("dark")
  })

  it("starts in the device's theme when nothing is stored, or the stored value is not a theme", () => {
    expect(run({ stored: null, dark: true }).attributes["data-theme"]).toBe("dark")
    expect(run({ stored: null, dark: false }).attributes["data-theme"]).toBe("light")
    expect(run({ stored: "system", dark: true }).attributes["data-theme"]).toBe("dark")
  })

  it("falls back to the device's theme when storage is blocked", () => {
    expect(run({ throws: true, dark: true }).attributes["data-theme"]).toBe("dark")
  })
})
