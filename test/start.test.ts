import { describe, expect, it } from "vitest"
import { INSTALL_LINE, PLAN_URL, readme } from "../lib/addresses"
import { DOCS } from "../lib/site/copy/docs"
import { DOWNLOAD } from "../lib/site/copy/download"
import { INDEX } from "../lib/site/copy/index"
import { SECURITY } from "../lib/site/copy/security"
import { COPS_VERSION, LANGS, type Lang, type Page } from "../lib/site/i18n"
import { BLUE_HELP, SCHEMA_COMING_SOON, textOf } from "../lib/site/output"
import { AFTER_INSTALL, START } from "../lib/site/start"
import { ALL_PAGES, codeTexts } from "./pages"

// What a newcomer meets first: the version, the install, the first commands, the tiers and what a red check does.
// Each test names the words that disagreed, or were missing, before it.

const htmlOf = (page: Page, lang: Lang) => ALL_PAGES.find(([p, l]) => p === page && l === lang)![2]
/** The text a reader sees, with every tag removed. */
const textIn = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
const plain = (s: string) => s.replace(/`/g, "")
/** Every string of a copy object. */
const strings = (v: unknown): string[] => (typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(strings) : [])
const START_PAGES: Page[] = ["index", "docs", "download"]

describe("the version", () => {
  it("is called a release candidate, and explained, where a page installs one, and never when it is not one", () => {
    const candidate = COPS_VERSION.includes("-rc.")
    for (const lang of LANGS) {
      for (const page of START_PAGES) {
        const text = textIn(htmlOf(page, lang))
        if (candidate) expect(text, `${page}/${lang}`).toContain(plain(START[lang].rc))
        else expect(text, `${page}/${lang}`).not.toMatch(/release candidate|kandidat rilis/i)
      }
      if (candidate) expect(INDEX[lang].hero.facts[0], lang).toMatch(/release candidate|kandidat rilis/)
    }
  })
})

describe("the first commands", () => {
  it("are the same sequence, install first, on the home, docs and download pages", () => {
    const sequence = [INSTALL_LINE, ...AFTER_INSTALL]
    for (const lang of LANGS) {
      for (const page of START_PAGES) {
        // the command lines of the page, in its order; the download page has other ways to install in between
        const shown = [...htmlOf(page, lang).matchAll(/<div class="quiet">[\s\S]*?<code>([\s\S]*?)<\/code>/g)].map((m) => textIn(m[1]))
        const at = shown.indexOf(AFTER_INSTALL[0])
        expect(shown.slice(at, at + AFTER_INSTALL.length), `${page}/${lang}`).toEqual([...AFTER_INSTALL])
        expect(shown.slice(0, at), `${page}/${lang}: the install line comes first`).toContain(sequence[0])
      }
    }
  })

  it("come with the folder that must be on PATH where the page tells how to start", () => {
    for (const lang of LANGS) for (const page of ["docs", "download"] as const) expect(textIn(htmlOf(page, lang)), `${page}/${lang}`).toContain(plain(START[lang].path))
  })

  it("say one thing about the advisory data: fetched before the first check, and again for newer data", () => {
    for (const lang of LANGS) {
      for (const page of ["docs", "download"] as const) expect(textIn(htmlOf(page, lang)), `${page}/${lang}`).toContain(plain(START[lang].data))
      expect(SECURITY[lang].data.lead, lang).toMatch(/again when you want newer data|lagi bila Anda ingin data yang lebih baru/)
      for (const s of [INDEX, DOCS, DOWNLOAD, SECURITY].flatMap((copy) => strings(copy[lang]))) expect(s, lang).not.toMatch(/fetch(es)? (it|the advisory data) once|you fetch once|unduh(nya)? (data peringatan )?sekali\b/i)
    }
  })
})

describe("the tiers", () => {
  it("are each explained in the docs table when a page prints them", () => {
    const printed = new Set([
      ...DOCS.en.ref.rows.map(([, tier]) => tier),
      ...SCHEMA_COMING_SOON.map(textOf).flatMap((l) => /^(\w+) {2,}\w/.exec(l)?.[1] ?? []),
      ...BLUE_HELP.map(textOf).flatMap((l) => /^tier: (\w+)$/.exec(l)?.[1] ?? []),
    ])
    expect(printed.size).toBeGreaterThanOrEqual(4)
    for (const lang of LANGS) {
      expect(new Set(DOCS[lang].ref.tiers.map(([tier]) => tier)), lang).toEqual(printed)
      for (const [tier, means] of DOCS[lang].ref.tiers) expect(textIn(htmlOf("docs", lang)), `${tier}/${lang}`).toContain(plain(means))
    }
  })
})

describe("a red check of another host", () => {
  // internal/engine/exposure/probe.go of sgnd/cops at COPS_VERSION, in its order.
  const PORTS = [2375, 2376, 2379, 3000, 3306, 5432, 5672, 6379, 8001, 8080, 9000, 9090, 9092, 9200, 9443, 10250, 15672, 27017]

  it("lists every port and what it is sent, the same in both languages", () => {
    expect(PORTS).toHaveLength(18)
    for (const lang of LANGS) {
      const { rows } = SECURITY[lang].red.ports
      expect(rows.map(([port]) => Number(port)), lang).toEqual(PORTS)
      const codes = codeTexts(htmlOf("security", lang))
      rows.forEach(([port, , sent], k) => {
        const code = /`([^`]+)`/.exec(sent)?.[1]
        expect(code, `${port}/${lang}`).toBe(/`([^`]+)`/.exec(SECURITY.en.red.ports.rows[k][2])?.[1])
        if (code) expect(codes, `${port}/${lang}`).toContain(code)
      })
    }
  })

  it("names both ways to allow it, and the saved permission wherever NEEDS_PERSON is an agent's answer", () => {
    for (const lang of LANGS) {
      expect(SECURITY[lang].red.lead).toContain("`cops red grant add HOST`")
      expect(SECURITY[lang].red.lead).toMatch(/types the host name|mengetik nama host/)
      const agent = [INDEX[lang].teams.red.who, INDEX[lang].agents.lead, INDEX[lang].faq.items[2][1], SECURITY[lang].red.points[3]]
      for (const s of agent) expect(s, lang).toMatch(/permission|izin/)
    }
  })
})

describe("the words of these pages", () => {
  it("say on the Indonesian pages that the README, the guides and the release page are in English", () => {
    const cards = [...htmlOf("docs", "id").matchAll(/<a class="card" href="([^"]+)">([\s\S]*?)<\/a>/g)]
    expect(cards.map(([, href]) => href)).toEqual([...DOCS.id.guides.items.map(([anchor]) => readme(anchor)), PLAN_URL])
    for (const [, href, body] of cards) expect(textIn(body), href).toContain("(bahasa Inggris)")
    expect(DOCS.id.hero.lead).toContain("berbahasa Inggris")
    expect(DOWNLOAD.id.ways.windows.body).toContain("berbahasa Inggris")
  })

  it("name no left or right side, which a narrow screen does not have", () => {
    for (const copy of [INDEX, DOCS, DOWNLOAD, SECURITY]) for (const s of strings(copy)) expect(s).not.toMatch(/\b(on the|the) (left|right)\b|\b(sebelah|kolom) (kiri|kanan)\b/i)
  })

  it("write the product name with a capital, outside code, addresses and terminal labels", () => {
    for (const copy of [INDEX, DOCS, DOWNLOAD, SECURITY]) {
      for (const s of strings(copy)) {
        const prose = s.replace(/`[^`]*`/g, "").replace(/sgnd\/cops|~\/\.cops|\bcops[_.-]\w+|\bcops (blue|red|update|schema|--help)|^cops version$/g, "")
        expect(prose, s).not.toMatch(/\bcops\b/)
      }
    }
  })
})
