import { describe, expect, it } from "vitest"
import {
  BUILD_COMMANDS,
  CHECKED_COMMIT,
  COPY,
  GO_VERSION,
  LANGS,
  LOCKFILES,
  RED_PORT_COUNT,
  SECRET_RULE_COUNT,
  type Copy,
  type Lang,
} from "../lib/landing/copy"
import { CONFIG_FINDINGS_TOTAL, SAMPLE, SAMPLE_COMMAND, SAMPLE_FINDINGS_TOTAL, SAMPLE_OUTPUT, TERMINALS, type OutLine } from "../lib/landing/output"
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

  it("writes one spelling of license in English", () => {
    for (const [path, value] of leaves(COPY.en)) expect(value, path).not.toMatch(/licence/i)
  })
})

describe("the commands on the page", () => {
  it.each(LANGS)("exist in the command line and use only its flags (%s)", (lang) => {
    const lines = commandsIn(lang)
    expect(lines.length).toBeGreaterThan(10)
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
})

describe("the output on the page", () => {
  const cuts = (lines: readonly OutLine[]) => lines.filter((line): line is Exclude<OutLine, string> => typeof line !== "string")
  const findings = (lines: readonly OutLine[]) => lines.filter((line) => typeof line === "string" && /^(critical|high|medium|low|info) /.test(line))

  it("shows a sample that is the command line's own words, with every cut marked", () => {
    expect(SAMPLE_COMMAND).toBe("cops blue check")
    expect(SAMPLE.commands).toEqual([SAMPLE_COMMAND])
    expect(SAMPLE_OUTPUT[0]).toMatch(/^blue team: FAILED \(/)
    // The folder holds seven findings: the two shown and the cut add up to them.
    const cut = cuts(SAMPLE_OUTPUT)
    expect(cut).toHaveLength(1)
    expect(cut[0]).toEqual({ cut: "findings", n: SAMPLE_FINDINGS_TOTAL - findings(SAMPLE_OUTPUT).length })
    // The note that the git history was not checked is kept, and so is what was not checked.
    expect(SAMPLE_OUTPUT.join("\n")).toContain("note: secret: the git history was not checked")
    expect(SAMPLE_OUTPUT.at(-1)).toBe("not checked, not built yet: code, package, license")
    // The page says the key is fake and its value never printed; no block may print a key.
    for (const terminal of TERMINALS) expect(JSON.stringify(terminal.lines)).not.toMatch(/AKIA[0-9A-Z]{8,}/)
  })

  it("says what each cut leaves out, and the numbers add up", () => {
    const config = TERMINALS.find((terminal) => terminal.id === "config")!
    expect(cuts(config.lines)[0]).toEqual({ cut: "findings", n: CONFIG_FINDINGS_TOTAL - findings(config.lines).length })
    // A block ends on what the command line ends on, or on a marker: no line is dropped unmarked.
    for (const terminal of TERMINALS) {
      if (terminal.origin === "source" || terminal.lines.length === 0) continue
      const last = terminal.lines.at(-1)
      const json = typeof last === "string" && last.startsWith("{")
      const ends = last === "not checked, not built yet: code, package, license"
      expect(ends || json || typeof last !== "string", `${terminal.id} ends on ${JSON.stringify(last)}`).toBe(true)
    }
  })

  it("marks every block as a run or as read from the source, in words", () => {
    for (const lang of LANGS) {
      for (const terminal of TERMINALS) {
        const label = COPY[lang].terminals[terminal.id]
        expect(label.length, `${lang} ${terminal.id}`).toBeGreaterThan(8)
        if (terminal.origin === "source") expect(label, `${lang} ${terminal.id}`).toMatch(lang === "en" ? /^From the source, not run/ : /^Dari kode sumber, tidak dijalankan/)
      }
    }
    // No check is run against any host, so no block that needs one is a run.
    expect(TERMINALS.filter((terminal) => terminal.origin === "run" && terminal.commands.some((c) => c.includes("red check") && !c.startsWith("COPS_AGENT=1"))))
      .toEqual([])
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

  it("keeps the plain sentence that a clean result is not proof, in both languages, as the statement of the limits", () => {
    expect(COPY.en.limits.statement.title).toBe("A clean result is not proof that a project is safe.")
    expect(COPY.id.limits.statement.title).toBe("Hasil bersih bukan bukti bahwa sebuah proyek aman.")
    // The hero points to it instead of saying it small.
    for (const lang of LANGS) expect(COPY[lang].hero.proofLink.length).toBeGreaterThan(10)
  })

  it("says what is coming soon, and that the release is coming soon", () => {
    expect(COPY.en.limits.items.map((item) => item.title)).toContain("Coming soon: more checks")
    expect(COPY.en.limits.items.map((item) => item.title)).toContain("Release: coming soon")
    expect(COPY.id.limits.items.map((item) => item.title)).toContain("Segera hadir: pemeriksaan lain")
    expect(COPY.id.limits.items.map((item) => item.title)).toContain("Rilis: segera hadir")
    expect(COPY.en.hero.sub).toContain("coming soon")
    expect(COPY.id.hero.sub).toContain("segera hadir")
  })

  // The product is presented as ready: what is not built yet says "Coming soon", never
  // "planned", "not yet", "shallow" or a sample or example. Terminal output is the CLI's own
  // and is checked against the CLI elsewhere, so only the page copy is read here.
  it("uses no word that presents the product as unfinished", () => {
    const banned = /\b(planned|not yet|not built yet|shallow|samples?|examples?|for example)\b|contoh|direncanakan|dangkal|belum dibangun|belum bisa/i
    const strings: string[] = []
    const walk = (v: unknown): void => {
      if (typeof v === "string") strings.push(v)
      else if (Array.isArray(v)) v.forEach(walk)
      else if (v && typeof v === "object") Object.values(v).forEach(walk)
    }
    for (const lang of LANGS) walk(COPY[lang])
    expect(strings.filter((t) => banned.test(t))).toEqual([])
  })
})

// What the command line does is said in a few sentences, and a reworded one can say the opposite
// and still pass every test above. These are pinned word for word, in both languages: changing one
// means reading the source again (test/cli-source.test.ts is what that reading is checked against)
// and changing the pin in the same commit.
describe("the sentences that say what the command line does", () => {
  type Claim = { name: string; read: (c: Copy) => string; en: string[]; id: string[] }
  const CLAIMS: Claim[] = [
    {
      name: "the blue team makes no network call",
      read: (c) => c.teams.blue.body,
      en: ["It makes no network call."],
      id: ["Tidak ada panggilan jaringan."],
    },
    {
      name: "an AI agent gets NEEDS_PERSON and nothing is sent",
      read: (c) => c.teams.red.body,
      en: ["An AI agent gets `NEEDS_PERSON`, and nothing is sent."],
      id: ["Agen AI mendapat `NEEDS_PERSON`, dan tidak ada yang dikirim."],
    },
    {
      name: "the red team is for hosts you own or may test in writing, and a person types the host name",
      read: (c) => c.teams.red.body,
      en: [
        "Use it only on hosts you own or may test in writing.",
        "Your own machine needs no permission.",
        "Before it sends anything to another host, it asks a person at a terminal to type the host name.",
      ],
      id: [
        "Gunakan hanya pada host milik sendiri atau yang boleh diuji secara tertulis.",
        "Komputer sendiri tidak memerlukan izin.",
        "Sebelum mengirim apa pun ke host lain, ia meminta seseorang di terminal mengetik nama host.",
      ],
    },
    {
      name: "a red check opens one connection to each port, and may open a second over TLS",
      read: (c) => c.checks.rows[3].body,
      en: [`opens one connection to each of ${RED_PORT_COUNT} ports`, "It may open a second one, over TLS, to a port that gives no clear answer."],
      id: [`membuka satu sambungan ke masing-masing dari ${RED_PORT_COUNT} port`, "Ia dapat membuka sambungan kedua, lewat TLS, ke port yang tidak memberi jawaban jelas."],
    },
    {
      name: "with no advisory data the dependency check is skipped and the gate can pass; with data the project fails",
      read: (c) => c.limits.lockfiles.body,
      en: [
        "such as Poetry, Cargo or Bun, is not checked.",
        "With no advisory data on the machine, the dependency check is skipped and the gate can still pass",
        "Once the data is fetched, the same project fails the gate with `kind-failed`",
        "Naming the kind with `--only dependency` fails it in both cases.",
      ],
      id: [
        "seperti Poetry, Cargo, atau Bun, tidak diperiksa.",
        "Tanpa data peringatan di komputer, pemeriksaan dependensi dilewati dan gerbang masih bisa lolos",
        "Setelah datanya diunduh, proyek yang sama gagal di gerbang dengan `kind-failed`",
        "Menyebut jenisnya dengan `--only dependency` membuatnya gagal pada kedua keadaan.",
      ],
    },
    {
      name: "exit code 0 is a pass and 9 a fail, and a program gets JSON",
      read: (c) => c.teams.program.body,
      en: ["Run by a program, or with `COPS_AGENT=1`, it answers in JSON.", "Exit code 0 means the gate passed and 9 that it failed."],
      id: ["Jika dijalankan program, atau dengan `COPS_AGENT=1`, jawabannya berupa JSON.", "Kode keluar 0 berarti gerbang lolos dan 9 berarti gagal."],
    },
    {
      name: "the advisory data is fetched only when you run the command",
      read: (c) => c.checks.rows[1].body,
      en: ["`cops update --data` fetches the data, and only when you run it."],
      id: ["`cops update --data` mengunduh datanya, dan hanya saat perintah itu dijalankan."],
    },
    {
      name: "a clean result ends with what was not checked",
      read: (c) => c.limits.statement.body,
      en: ["Every answer ends with what was not checked."],
      id: ["Setiap jawaban ditutup dengan apa yang tidak diperiksa."],
    },
    {
      name: "it is one scanner and never runs or wraps another",
      read: (c) => c.build.answers.items[0].a,
      en: ["It never runs or wraps another scanner."],
      id: ["tidak pernah menjalankan atau membungkus pemindai lain."],
    },
  ]

  it.each(CLAIMS)("pins: $name", (claim) => {
    for (const lang of LANGS) {
      const text = claim.read(COPY[lang])
      for (const part of claim[lang]) expect(text, `${lang}: ${part}`).toContain(part)
    }
  })

  it("no longer says what the code does not do", () => {
    // A project of other lockfiles does not "fail instead of passing as clean" with no data.
    expect(COPY.en.limits.lockfiles.body).not.toMatch(/instead of passing as clean/)
    expect(COPY.id.limits.lockfiles.body).not.toMatch(/bukan lolos sebagai bersih/)
    // The tool cannot know what you own or may test, so it does not say that it tests only that.
    for (const [path, value] of leaves(COPY.en)) expect(value, path).not.toMatch(/tests only what/i)
    for (const [path, value] of leaves(COPY.id)) expect(value, path).not.toMatch(/yang diuji hanya apa yang/i)
    // One connection is not the whole story: a second one over TLS is said wherever the first is.
    for (const lang of LANGS) {
      const sentences = leaves(COPY[lang]).filter(([, value]) => value.includes(String(RED_PORT_COUNT)))
      expect(sentences.length).toBeGreaterThan(0)
      for (const [path, value] of sentences) expect(value, `${lang} ${path}`).toMatch(/TLS/)
    }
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
    expect(COPY.en.limits.lockfiles.body).toContain("the five files above")
    expect(COPY.id.limits.lockfiles.body).toContain("lima berkas di atas")
  })

  it("lists the lockfiles the packages row names, in both languages", () => {
    for (const lang of LANGS) {
      for (const name of LOCKFILES) expect(COPY[lang].checks.rows[1].body, `${lang} ${name}`).toContain(`\`${name}\``)
    }
  })

  it("has one block of output for each kind of check, in the order of the rows", () => {
    for (const lang of LANGS as readonly Lang[]) expect(COPY[lang].checks.rows).toHaveLength(4)
    expect(TERMINALS.filter((terminal) => ["secret", "dependency", "config", "red"].includes(terminal.id)).map((terminal) => terminal.id)).toEqual([
      "secret",
      "dependency",
      "config",
      "red",
    ])
  })
})
