import { readFileSync } from "node:fs"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import ErrorEn from "../app/(en)/error"
import ErrorId from "../app/(id)/error"
import { LandingPage } from "../components/features/landing/landing-page"
import { NotFoundPage } from "../components/features/landing/not-found-page"
import { BUILD_COMMANDS, COPY, LANGS, SAMPLE_OUTPUT, type Lang } from "../lib/landing/copy"
import { leaves } from "./support"

const html = (lang: Lang) => renderToStaticMarkup(createElement(LandingPage, { lang }))
const attrs = (markup: string, name: string) => [...markup.matchAll(new RegExp(`${name}="([^"]*)"`, "g"))].map((m) => m[1])
const decode = (value: string) => value.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'")

describe("the landing page", () => {
  it.each(LANGS)("has one h1 and no skipped heading level (%s)", (lang) => {
    const markup = html(lang)
    expect(markup.match(/<h1[ >]/g)).toHaveLength(1)
    const levels = [...markup.matchAll(/<h([1-6])[ >]/g)].map((m) => Number(m[1]))
    expect(levels[0]).toBe(1)
    levels.forEach((level, index) => {
      if (index > 0) expect(level - levels[index - 1], `heading ${index}`).toBeLessThanOrEqual(1)
    })
  })

  it.each(LANGS)("has a section behind every link that points to one on the page (%s)", (lang) => {
    const markup = html(lang)
    const ids = new Set(attrs(markup, "id"))
    const targets = attrs(markup, "href").filter((href) => href.startsWith("#"))
    // The five header links, the four footer links, the hero and band buttons.
    expect(targets.length).toBeGreaterThanOrEqual(11)
    for (const target of targets) expect(ids.has(target.slice(1)), `${lang}: ${target}`).toBe(true)
  })

  it.each(LANGS)("has header items that jump to the sections of the page (%s)", (lang) => {
    const nav = new RegExp('<nav class="kl-nav"[^>]*>([\\s\\S]*?)</nav>').exec(html(lang))?.[1] ?? ""
    expect(attrs(nav, "href")).toEqual(["#checks", "#teams", "#limits", "#build", "#faq"])
    const labels = Object.values(COPY[lang].header.nav)
    for (const label of labels) expect(nav).toContain(`>${label}</a>`)
  })

  it.each(LANGS)("writes every aria-label in the language of the page (%s)", (lang) => {
    const markup = html(lang)
    const c = COPY[lang]
    const allowed = new Set([
      c.header.homeLabel,
      c.header.navLabel,
      c.header.themeToLight,
      c.header.themeToDark,
      c.hero.sampleLabel,
      ...c.checks.rows.map((row) => row.label),
      c.teams.programLabel,
      c.build.label,
    ])
    const labels = attrs(markup, "aria-label").map(decode)
    expect(labels.length).toBeGreaterThan(8)
    for (const label of labels) expect(allowed.has(label), `${lang}: ${label}`).toBe(true)
    // None of them is the English text on the Indonesian page.
    if (lang === "id") {
      const english = new Set(
        leaves(COPY.en)
          .map(([, value]) => value)
          .filter((value) => value !== COPY.id.header.otherLanguage.label),
      )
      for (const label of labels) expect(english.has(label), label).toBe(false)
    }
  })

  it.each(LANGS)("hides the $ prompt from assistive technology and has one for every command line (%s)", (lang) => {
    const markup = html(lang)
    const c = COPY[lang]
    const prompts = markup.match(/<span class="kl-prompt"[^>]*>/g) ?? []
    const lines =
      c.checks.rows.flatMap((row) => row.commands).length + c.teams.programCommands.length + BUILD_COMMANDS.length + 1 /* the sample */
    expect(prompts).toHaveLength(lines)
    for (const tag of prompts) expect(tag).toContain('aria-hidden="true"')
    // The prompt is not in the text of the command: the line starts with the command itself.
    expect(markup).toContain('$ </span><span class="kl-word">cops</span>')
  })

  it.each(LANGS)("keeps every flag in one piece, so a line can break only at a space (%s)", (lang) => {
    const markup = html(lang)
    for (const flag of ["--only", "--history", "--data"]) expect(markup).toContain(`<span class="kl-word">${flag}</span>`)
    // A word of a command is never split by markup inside it.
    expect(markup).not.toMatch(/<span class="kl-word">[^<]*<(?!\/span>)/)
  })

  it.each(LANGS)("shows the sample as its own lines, with a blank line kept as a line (%s)", (lang) => {
    const markup = html(lang)
    const out = markup.match(/<span class="kl-out">/g) ?? []
    expect(out).toHaveLength(SAMPLE_OUTPUT.length)
    expect(markup).toContain('<span class="kl-out"> </span>')
  })

  it.each(LANGS)("leaves no raw backtick on the page (%s)", (lang) => {
    expect(html(lang)).not.toContain("`")
  })

  it.each(LANGS)("gives every link a name, and every link to another page the language it is in (%s)", (lang) => {
    const markup = html(lang)
    for (const m of markup.matchAll(/<a ([^>]*)>([\s\S]*?)<\/a>/g)) {
      const text = m[2].replace(/<[^>]*>/g, "").trim()
      expect(text.length > 0 || /aria-label="[^"]+"/.test(m[1]), `an unnamed link: ${m[1]}`).toBe(true)
    }
    const other = COPY[lang].header.otherLanguage
    // React writes the attribute as hrefLang; HTML does not care about the case.
    expect(markup).toMatch(new RegExp(`<a href="${other.lang === "id" ? "/id" : "/"}" hreflang="${other.lang}" lang="${other.lang}"`, "i"))
  })

  it("has the switch to the other theme as a button with a name", () => {
    for (const lang of LANGS) {
      const button = /<button[^>]*kl-iconbtn[^>]*>/.exec(html(lang))?.[0] ?? ""
      expect(button).toContain('type="button"')
      expect(button).toContain("aria-label=")
    }
  })

  it("uses plain anchors, so a click between / and /id is a full page load", () => {
    expect(readFileSync("components/features/landing/landing-page.tsx", "utf8")).not.toMatch(/from "next\/link"/)
  })

  it("has no sign-in, no price and no account link, because there is none", () => {
    for (const lang of LANGS) {
      const markup = html(lang)
      // "login" is a word the page uses about the services it looks at ("tries no login"), so it is not banned.
      expect(markup).not.toMatch(/\bsign[ -]?(in|up)\b|\bpricing\b|\bprices?\b|\bharga\b|\bmasuk dengan\b|\bbuat akun\b|my\.efolusi\.com|sso\.efolusi\.com/i)
    }
  })
})

describe("the 404", () => {
  it("is in English first and Indonesian second, marked with its language", () => {
    const markup = renderToStaticMarkup(createElement(NotFoundPage))
    expect(markup).toContain(COPY.en.notFound.title)
    expect(markup).toContain(`<section class="kl-notice" lang="id">`)
    expect(markup).toContain(COPY.id.notFound.title)
    expect(markup).toContain('href="/"')
    expect(markup).toContain('href="/id"')
  })
})

describe("the error boundary of each language", () => {
  it.each([
    ["en", ErrorEn],
    ["id", ErrorId],
  ] as const)("says its message in its own language (%s)", (lang, Boundary) => {
    const markup = renderToStaticMarkup(createElement(Boundary, { error: new Error("x"), reset: () => {} }))
    expect(markup).toContain(COPY[lang].errors.title)
    expect(markup).toContain(COPY[lang].errors.retry)
    expect(markup).toContain(COPY[lang].errors.reload)
    const other: Lang = lang === "en" ? "id" : "en"
    expect(markup).not.toContain(COPY[other].errors.title)
  })

  it("exists in each language group, so /id does not fall to the global one", () => {
    expect(readFileSync("app/(en)/error.tsx", "utf8")).toContain('lang="en"')
    expect(readFileSync("app/(id)/error.tsx", "utf8")).toContain('lang="id"')
  })
})
