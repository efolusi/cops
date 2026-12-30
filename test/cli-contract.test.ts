import { beforeAll, describe, expect, it } from "vitest"
import { SCREENS } from "../lib/site/art"
import { DOCS } from "../lib/site/copy/docs"
import { INDEX } from "../lib/site/copy/index"
import { LANGS } from "../lib/site/i18n"
import { OG_LINES } from "../lib/site/og-card"
import { COPS_VERSION } from "../lib/site/version"
import { AGENT_BLUE, AGENT_RED, AGENT_RED_SHORT, BLUE_CHECK, BLUE_HELP, CUT, RED_QUESTION, SCHEMA_COMING_SOON, textOf, type Line } from "../lib/site/output"
import { copsBin, haveBin, mustHaveBin, runAtTerminal, runJson } from "./cli-binary"
import { ALL_PAGES, codeTexts, commandsIn } from "./pages"
import { emptyDir, writeShop } from "./shop"

// Every command, flag and printed line the pages show, against the release of the command line they describe
// (COPS_VERSION). CI downloads that release (.github/workflows/ci.yml); the command table is read from the
// program itself, `cops schema` and `--help` as JSON, so it is the table the release has, not a copy. A command
// a page shows that the release does not have, a flag it does not take, or a line it does not print fails here.
const run = haveBin ? describe : describe.skip

type Help = { usage: string; tier?: string; built: boolean; commands?: string[]; flags?: { name: string; value: string; usage: string }[] }
type SchemaRow = { command: string; tier: string; built: boolean }

const json = (args: string[], cwd = emptyDir()) => JSON.parse(runJson(args, cwd).stdout)
const collapse = (s: string) => s.replace(/\s+/g, " ").trim()
/** The lines a terminal showed, without the empty ones. */
const linesOf = (text: string) => text.split("\n").filter((l) => l.trim() !== "")
/** The lines of a block as the page shows them, without the typed command, the cuts and the empty lines. */
const shown = (block: Line[]) =>
  block
    .filter((l) => !(l.length === 1 && l[0][0] === "c"))
    .map(textOf)
    .filter((t) => t.trim() !== "" && t !== CUT)

/** True when `want` is found in `have` in order, each line whole; lines may be left out between them. */
function inOrder(want: string[], have: string[]): string | null {
  let at = 0
  for (const w of want) {
    const k = have.indexOf(w, at)
    if (k < 0) return w
    at = k + 1
  }
  return null
}

const SEVERITY = ["critical", "high", "medium", "low", "info", "unrated"]
/**
 * The lines of a check's answer as blocks: a finding's line with its `at` and `fix` lines under it, or one line.
 * Findings of the same severity come in the order of their IDs, and a secret's ID is keyed by the machine's own
 * key in ~/.cops (README "What works today"), so two runs on two machines may list them the other way round.
 */
function blocks(lines: string[]): string[][] {
  const out: string[][] = []
  for (const l of lines) {
    if (/^ {9}\S/.test(l) && out.length) out[out.length - 1].push(l)
    else out.push([l])
  }
  return out
}
const severityOf = (b: string[]) => SEVERITY.indexOf(b[0].split(" ")[0])

run(`the pages against cops ${COPS_VERSION}`, () => {
  // set up when the suite runs, not when it is collected: a skipped suite is still collected
  let shop = ""
  let schema: SchemaRow[] = []
  let built: SchemaRow[] = []
  let top: Help
  const helps = new Map<string, Help>()
  const helpOf = (command: string): Help => {
    if (!helps.has(command)) helps.set(command, json([...command.split(" ").filter(Boolean), "--help"]).data)
    return helps.get(command)!
  }
  beforeAll(() => {
    shop = writeShop()
    schema = json(["schema", "--coming-soon"]).data.commands
    built = schema.filter((c) => c.built)
    top = helpOf("")
  })

  it("is the release the pages name, when CI runs it", () => {
    const version = json(["version"]).data.version
    if (mustHaveBin) expect(version, copsBin).toBe(COPS_VERSION)
    else expect([COPS_VERSION, "dev"]).toContain(version)
  })

  it("shows only commands the release has built, each with flags the command takes", () => {
    const globalFlags = new Set(["--help", "-h", "--version"])
    for (const [page, lang, html] of ALL_PAGES) {
      for (const shownCmd of commandsIn(html)) {
        const words = shownCmd.replace(/^COPS_AGENT=1 /, "").split(/\s+/).slice(1)
        // the longest run of words that is a built command; none at all is the top level (`cops --help`)
        const match = built.map((c) => c.command).filter((c) => words.join(" ") === c || words.join(" ").startsWith(c + " ")).sort((a, b) => b.length - a.length)[0]
        const rest = match ? words.slice(match.split(" ").length) : words
        expect(match !== undefined || rest.every((w) => globalFlags.has(w)), `${page}/${lang}: ${shownCmd} is not a built command of cops ${COPS_VERSION}`).toBe(true)
        const help = match ? helpOf(match) : top
        const flags = new Map((help.flags ?? []).map((f) => [f.name, f.value]))
        const arg = /^cops [a-z ]+? (\[?[A-Z]+\]?)(?: \[flags\])?$/.exec(help.usage)?.[1]
        for (let k = 0; k < rest.length; k++) {
          const w = rest[k]
          if (w.startsWith("-")) {
            const name = w.split("=")[0]
            expect(flags.has(name) || globalFlags.has(name), `${page}/${lang}: ${shownCmd}: ${name} is not a flag of cops ${match ?? ""}`).toBe(true)
            if (flags.get(name) && !w.includes("=")) k++ // the flag's value
          } else {
            // a word that is not a flag is the one the command takes (FOLDER, HOST), or its name as help writes it
            expect(arg, `${page}/${lang}: ${shownCmd}: cops ${match} takes no ${w}`).toBeDefined()
          }
        }
      }
    }
  })

  it("shows every flag written alone as code as a flag of a built command", () => {
    const all = new Set(["--help", "--version"])
    for (const c of built) for (const f of helpOf(c.command).flags ?? []) all.add(f.name)
    for (const [page, lang, html] of ALL_PAGES) {
      for (const t of codeTexts(html)) if (/^--[a-z][a-z-]*$/.test(t)) expect(all.has(t), `${page}/${lang}: ${t}`).toBe(true)
    }
  })

  it("runs every blue check a page shows, and none is a usage error", () => {
    const blue = new Set(ALL_PAGES.flatMap(([, , html]) => commandsIn(html)).filter((c) => /^(COPS_AGENT=1 )?cops blue check\b/.test(c) && !c.includes("--help")))
    expect(blue.size).toBeGreaterThan(3)
    for (const c of blue) {
      const args = c.replace(/^COPS_AGENT=1 /, "").split(/\s+/).slice(1).filter((w) => !/^\[?[A-Z]+\]?$/.test(w))
      const r = runJson(args, emptyDir())
      expect(r.status, `${c}: ${r.stdout}`).not.toBe(2)
    }
  })

  it("names the tier of each command as the release does", () => {
    for (const lang of ["en", "id"] as const) {
      for (const [cmd, tier] of DOCS[lang].ref.rows) {
        const name = cmd.replace(/^cops /, "").replace(/ \[?[A-Z]+\]?$/, "").replace(/ --data$/, "")
        expect(schema.find((c) => c.command === name)?.tier, cmd).toBe(tier)
      }
    }
  })

  it("prints, in cops schema, only tiers the docs explain, and every one of them", () => {
    const tiers = [...new Set(built.map((c) => c.tier))].sort()
    for (const lang of LANGS) expect(DOCS[lang].ref.tiers.map(([tier]) => tier).sort(), lang).toEqual(tiers)
  })

  it("prints the check of the shop the way the home page shows it", () => {
    const r = runAtTerminal(["blue", "check"], shop)
    const have = blocks(linesOf(r.stdout))
    const want = blocks(shown(BLUE_CHECK).slice(0, -1))
    // each block the page shows is a block of the run: its first line, then the lines under it as printed
    for (const b of want) {
      const twin = have.find((h) => h[0] === b[0])
      expect(twin, `${b[0]}\n---\n${r.stdout}`).toBeDefined()
      expect(twin!.slice(0, b.length), b[0]).toEqual(b)
    }
    // the findings in the order of their severity, as the command line sorts them
    const sev = want.map(severityOf).filter((k) => k >= 0)
    expect(sev).toEqual([...sev].sort((a, b) => a - b))
    // the lines that are not findings, in the order printed
    const rest = (bs: string[][]) => bs.filter((b) => severityOf(b) < 0).map((b) => b[0])
    expect(inOrder(rest(want), rest(have)), r.stdout).toBeNull()
    expect(BLUE_CHECK.at(-1)).toEqual([["exit", `exit ${r.status}`]])
  })

  it("counts the findings and names the places the hero names", () => {
    const d = json(["blue", "check"], shop).data
    const count = (sev: string) => d.findings.filter((f: { severity: string }) => f.severity === sev).length
    for (const lang of LANGS) expect(INDEX[lang].hero.counts, lang).toEqual([`${count("critical")} critical`, `${count("high")} high`, `${count("medium")} medium`])
    const places = d.findings.map((f: { severity: string; locations: { file: string; line: number }[] }) => [f.severity, `${f.locations[0].file}:${f.locations[0].line}`])
    for (const [sev, at] of [["critical", "ci.yml:9"], ["high", "Dockerfile:4"], ["high", "settings.ini:2"]]) {
      expect(places.some(([s, p]: string[]) => s === sev && p.endsWith(at)), `${sev} ${at}`).toBe(true)
    }
    expect(d.gate.failed_rules).toEqual(["kind-skipped", "secret-found", "severity-high"])
  })

  it("answers a program the way the agent terminals show it", () => {
    const blue = runJson(["blue", "check", "--skip", "dependency"], shop)
    expect(textOf(AGENT_BLUE[0])).toBe("COPS_AGENT=1 cops blue check --skip dependency")
    const before = AGENT_BLUE[1].slice(0, -1).map(([, t]) => t).join("")
    expect(blue.stdout.startsWith(before), blue.stdout).toBe(true)
    expect(blue.status).toBe(9)
    const red = runJson(["red", "check", "staging.example.com"], emptyDir())
    expect(red.status).toBe(6)
    for (const block of [AGENT_RED, AGENT_RED_SHORT]) {
      const segs = block[1]
      const cut = segs.findIndex(([, t]) => t.trim() === CUT)
      const head = segs.slice(0, cut).map(([, t]) => t).join("")
      const tail = segs.slice(cut + 1).map(([, t]) => t).join("")
      // the space before a cut is the page's, for reading; the cut stands for the text it leaves out
      expect(red.stdout.startsWith(head.trimEnd()), head).toBe(true)
      expect(red.stdout.trim().endsWith(tail), tail).toBe(true)
    }
  })

  it("asks a person at the terminal what the security page shows, and sends nothing when the name is wrong", () => {
    const r = runAtTerminal(["red", "check", "staging.example.com"], emptyDir(), "nope\n")
    const have = linesOf(r.stdout).map((l) => l.replace(/^nope$/, ""))
    for (const line of shown(RED_QUESTION)) expect(have.some((h) => h.startsWith(line.trimEnd())), line).toBe(true)
    expect(r.stdout + r.stderr).toContain("nothing was sent")
  })

  it("lists the commands that are not built the way the roadmap terminal shows them", () => {
    const r = runAtTerminal(["schema", "--coming-soon"], emptyDir())
    expect(inOrder(shown(SCHEMA_COMING_SOON), linesOf(r.stdout)), r.stdout).toBeNull()
  })

  it("prints the help of a blue check, whole, the way the docs page shows it", () => {
    const r = runAtTerminal(["blue", "check", "--help"], emptyDir())
    expect(linesOf(r.stdout)).toEqual(shown(BLUE_HELP).filter((l) => l.trim() !== ""))
  })

  it("prints each line a picture's laptop shows", () => {
    const outputs = [
      runAtTerminal(["blue", "check"], shop).stdout,
      runAtTerminal(["blue", "check", "--skip", "dependency"], emptyDir()).stdout,
      runAtTerminal(["--help"], emptyDir()).stdout,
      runAtTerminal(["red", "check", "staging.example.com"], emptyDir(), "nope\n").stdout,
    ]
      .flatMap(linesOf)
      .map(collapse)
    for (const [name, sc] of Object.entries(SCREENS)) {
      for (const line of sc.out) expect(outputs.some((o) => o.startsWith(collapse(line))), `${name}: ${line}`).toBe(true)
    }
    // the social card's terminal: its command, then lines the check of the shop prints, and the exit code
    expect(OG_LINES[0]).toBe("$ cops blue check")
    for (const line of OG_LINES.slice(1, -1).filter((l) => l !== "…")) expect(outputs.some((o) => o.startsWith(collapse(line))), `og: ${line}`).toBe(true)
    expect(OG_LINES.at(-1)).toBe(`exit ${runJson(["blue", "check"], shop).status}`)
  })

  it("has the error codes the pages name", () => {
    expect(runJson(["red", "check", "staging.example.com"], emptyDir()).stdout).toContain('"code":"NEEDS_PERSON"')
    const comingSoon = schema.find((c) => !c.built)!.command.split(" ")
    expect(runJson(comingSoon, emptyDir()).stdout).toContain('"code":"COMING_SOON"')
  })

  it("returns each exit code the docs page lists, and the home page's three, in both languages", () => {
    for (const lang of LANGS) {
      expect(DOCS[lang].contract.exits.map(([c]) => c), lang).toEqual(DOCS.en.contract.exits.map(([c]) => c))
      expect(INDEX[lang].gate.exits.map(([c]) => c), lang).toEqual(["0", "9", "6"])
    }
    const codes = DOCS.en.contract.exits.map(([c]) => Number(c))
    const seen = new Map<number, string>([
      [runJson(["blue", "check"], shop).status, "a failed gate"],
      [runJson(["blue", "check", "--skip", "dependency"], emptyDir()).status, "a passed gate"],
      [runJson(["red", "check", "staging.example.com"], emptyDir()).status, "a stop for a person"],
      [runJson(schema.find((c) => !c.built)!.command.split(" "), emptyDir()).status, "a command not built"],
      [runJson(["blue", "check", "--no-such-flag"], emptyDir()).status, "a usage error"],
      [runJson(["blue", "check", "/no/such/folder"], emptyDir()).status, "a folder that is not there"],
    ])
    expect([...seen.keys()].sort()).toEqual([...codes].sort())
  })
})

describe("the release the pages describe", () => {
  it("is downloaded when it is the CI workflow, so the tests above do not skip", () => {
    if (mustHaveBin) expect(haveBin, `COPS_BIN=${process.env.COPS_BIN}`).toBe(true)
    else expect(true).toBe(true)
  })
})
