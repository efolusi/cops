import { describe, expect, it } from "vitest"
import {
  BUILD_COMMANDS,
  CHECKED_COMMIT,
  COPY,
  GO_VERSION,
  LANGS,
  LOCKFILES,
  RED_PORT_COUNT,
  SAMPLE_COMMAND,
  SAMPLE_OUTPUT,
  SECRET_RULE_COUNT,
} from "../lib/landing/copy"
import { commandsIn, leaves, shape } from "./support"

// The commands that are built (internal/cli/builtin.go, `handlers`) and the flags of those commands
// (internal/cli/check.go, blue.go, update.go) at CHECKED_COMMIT. test/cli-source.test.ts reads the
// Go source and fails when either list here is wrong, so these lists are not trusted on their own.
const COMMANDS = ["blue check", "red check", "update", "schema", "version"]
const FLAGS = ["--only", "--skip", "--timeout", "--history", "--advisories", "--data"]
// The kinds `--only` takes on the blue team's check, built today.
const BLUE_KINDS = ["secret", "dependency", "iac", "workflow"]

describe("copy", () => {
  it("has the same shape in English and Indonesian", () => {
    expect(shape("id")).toEqual(shape("en"))
  })

  it("keeps the commands the same in both languages", () => {
    expect(commandsIn("id")).toEqual(commandsIn("en"))
    expect(COPY.id.checks.rows.map((row) => row.commands)).toEqual(COPY.en.checks.rows.map((row) => row.commands))
  })

  it.each(LANGS)("has no em dash or en dash (%s)", (lang) => {
    for (const [path, value] of leaves(COPY[lang])) expect(value, `${lang} ${path}`).not.toMatch(/[\u2013\u2014]/)
  })

  it.each(LANGS)("leaves no stray backtick (%s)", (lang) => {
    for (const [path, value] of leaves(COPY[lang])) expect((value.match(/`/g) ?? []).length % 2, `${lang} ${path}`).toBe(0)
  })

  it("names its own language and the other one", () => {
    expect(COPY.en.htmlLang).toBe("en")
    expect(COPY.id.htmlLang).toBe("id")
    expect(COPY.en.header.otherLanguage).toEqual({ label: "Bahasa Indonesia", lang: "id" })
    expect(COPY.id.header.otherLanguage).toEqual({ label: "English", lang: "en" })
  })

  it("says in both languages which commit it was checked against", () => {
    expect(CHECKED_COMMIT).toMatch(/^[0-9a-f]{7}$/)
    for (const lang of LANGS) {
      expect(COPY[lang].hero.proof).toContain(CHECKED_COMMIT)
      expect(COPY[lang].checks.lede).toContain(CHECKED_COMMIT)
      expect(COPY[lang].limits.lede).toContain(CHECKED_COMMIT)
    }
  })

  it("starts no sentence with the product name, which is written in lower case", () => {
    for (const lang of LANGS) {
      for (const [path, value] of leaves(COPY[lang])) {
        // A title, a heading and a label are names, not sentences: only text that ends like one is read.
        if (!/[.!?]$/.test(value)) continue
        expect(value, `${lang} ${path}`).not.toMatch(/(^|[.!?] )cops\b/)
      }
    }
  })
})

describe("the commands on the page", () => {
  it.each(LANGS)("exist in the command line and use only its flags (%s)", (lang) => {
    const lines = commandsIn(lang)
    expect(lines.length).toBeGreaterThan(8)
    for (const line of lines) {
      const after = line.slice(line.lastIndexOf("cops ") + "cops ".length)
      expect(COMMANDS.some((name) => after === name || after.startsWith(`${name} `)), `${lang}: ${line}`).toBe(true)
      for (const flag of line.match(/(?<=\s)--[a-z][a-z-]*/g) ?? []) expect(FLAGS, `${lang}: ${line}`).toContain(flag)
    }
  })

  it("name only kinds that the blue team checks, and keep `--history` with the secret kind", () => {
    const all = [...commandsIn("en"), SAMPLE_COMMAND]
    for (const line of all) {
      const only = /--only (\S+)/.exec(line)?.[1]
      if (!only) continue
      for (const kind of only.split(",")) expect(BLUE_KINDS, line).toContain(kind)
      if (line.includes("--history")) expect(only.split(","), line).toContain("secret")
    }
    // A `--history` check is the only way to read the git history (the answer says so otherwise).
    expect(all.some((line) => line.includes("--history"))).toBe(true)
  })

  it("show a red check only on a host that cannot be someone's real one", () => {
    const red = commandsIn("en").filter((line) => line.includes("cops red check"))
    expect(red.length).toBeGreaterThan(0)
    for (const line of red) {
      const host = line.split(" ").at(-1)!
      expect(host === "HOST" || /(^|\.)example\.(com|org|net)$/.test(host), line).toBe(true)
    }
  })

  it("build the command line the way its Makefile does today", () => {
    expect(BUILD_COMMANDS).toEqual(["git clone https://github.com/sgnd/cops.git", "cd cops && make build", "./bin/cops version"])
    expect(COPY.en.build.lede).toContain(`Go ${GO_VERSION}`)
    expect(COPY.id.build.lede).toContain(`Go ${GO_VERSION}`)
  })

  it("show a sample that is the command line's own words, shortened at the dots", () => {
    expect(SAMPLE_COMMAND).toBe("cops blue check")
    expect(SAMPLE_OUTPUT[0]).toMatch(/^blue team: FAILED \(/)
    expect(SAMPLE_OUTPUT).toContain("...")
    // The page says the key is fake and its value never printed; the sample must not print a key.
    expect(SAMPLE_OUTPUT.join("\n")).not.toMatch(/AKIA[0-9A-Z]{8,}/)
  })
})

// The page may state only what the command line does. These are the promises a security page makes
// and this one may not: safety, completeness, prevention, a guarantee. The sentences that deny
// them ("not proof that a project is safe") are taken out first, and so is `safety tier`.
describe("no sentence promises more than the command line does", () => {
  const ALLOWED = [
    /not proof that a project is safe/gi,
    /bukan bukti bahwa sebuah proyek aman/gi,
    /safety tier/gi,
    /tingkat keamanannya/gi,
    /harmless question/gi,
    /pertanyaan yang tidak berbahaya/gi,
    /pola yang tidak aman/gi, // insecure patterns in source code, a thing that is not built
  ]
  const PROMISES = {
    en: /\b(safe|safely|secure[sd]?|security guarantee|protect\w*|guarantee\w*|prevent\w*|stops? (all|every)|complete\w*|comprehensive|100%|bulletproof|zero[- ]risk|enterprise[- ]grade|military)\b/i,
    id: /\b(aman|mengamankan|melindungi|perlindungan|menjamin|jaminan|mencegah|lengkap|menyeluruh|100%|antipeluru)\b/i,
  } as const
  const BUZZ = /\b(seamless\w*|powerful|revolutionary|cutting[- ]edge|next[- ]generation|effortless\w*|supercharge\w*|ai[- ]powered|game[- ]changer)\b|revolusioner|canggih|terdepan|inovatif/i

  function plain(lang: "en" | "id") {
    return leaves(COPY[lang]).map(([path, value]) => [path, ALLOWED.reduce((text, rule) => text.replace(rule, ""), value)] as const)
  }

  it.each(LANGS)("says nothing of safety, completeness or prevention (%s)", (lang) => {
    for (const [path, value] of plain(lang)) {
      // "Security" in a name ("security policy") is not a promise; the pattern above has no bare "security".
      expect(value, `${lang} ${path}`).not.toMatch(PROMISES[lang])
    }
  })

  it.each(LANGS)("uses no marketing buzzword (%s)", (lang) => {
    for (const [path, value] of plain(lang)) expect(value, `${lang} ${path}`).not.toMatch(BUZZ)
  })

  it("keeps the plain sentence that a clean result is not proof, in both languages", () => {
    expect(COPY.en.hero.proof).toContain("A clean result is not proof that a project is safe.")
    expect(COPY.id.hero.proof).toContain("Hasil bersih bukan bukti bahwa sebuah proyek aman.")
    expect(COPY.en.limits.items[0].title).toBe("A clean result is not proof")
    expect(COPY.id.limits.items[0].title).toBe("Hasil bersih bukan bukti")
  })

  it("names what is not built, and says that there is no release", () => {
    expect(COPY.en.limits.items.map((item) => item.title)).toContain("Not built yet")
    expect(COPY.en.limits.items.map((item) => item.title)).toContain("No release yet")
    expect(COPY.id.limits.items.map((item) => item.title)).toContain("Belum dibangun")
    expect(COPY.id.limits.items.map((item) => item.title)).toContain("Belum ada rilis")
    expect(COPY.en.hero.sub).toContain("there is no release yet")
    expect(COPY.id.hero.sub).toContain("belum ada rilis")
  })
})

// A number on the page is a number of the command line or of the standard, never a made-up one.
describe("the numbers on the page", () => {
  const ALLOWED_NUMBERS = new Set([
    String(RED_PORT_COUNT),
    GO_VERSION,
    "0", // exit code 0
    "1", // COPS_AGENT=1
    "9", // exit code 9
    "443", // the port a console behind a web server uses
    "3.0", // AGPL-3.0
  ])

  it.each(LANGS)("are the pinned constants and nothing else (%s)", (lang) => {
    const seen = new Set<string>()
    for (const [path, value] of leaves(COPY[lang])) {
      for (const match of value.matchAll(/(?<![\w.-])\d+(?:\.\d+)?(?![\w-])/g)) {
        seen.add(match[0])
        expect(ALLOWED_NUMBERS.has(match[0]), `${lang} ${path}: ${match[0]}`).toBe(true)
      }
    }
    expect(seen.has(String(RED_PORT_COUNT))).toBe(true)
  })

  it("writes the counts that are small as words, and ties each word to its constant", () => {
    expect(SECRET_RULE_COUNT).toBe(7)
    expect(COPY.en.checks.rows[0].body.startsWith("Seven built-in rules")).toBe(true)
    expect(COPY.id.checks.rows[0].body.startsWith("Tujuh aturan bawaan")).toBe(true)
    expect(LOCKFILES).toHaveLength(5)
    expect(COPY.en.limits.items[2].body).toContain("the five files above")
    expect(COPY.id.limits.items[2].body).toContain("lima berkas di atas")
  })

  it("lists the lockfiles the packages row names, in both languages", () => {
    for (const lang of LANGS) {
      for (const name of LOCKFILES) expect(COPY[lang].checks.rows[1].body, `${lang} ${name}`).toContain(`\`${name}\``)
    }
  })
})
