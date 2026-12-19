import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import {
  BUILD_COMMANDS,
  GO_VERSION,
  LOCKFILES,
  RED_PORT_COUNT,
  SAMPLE_OUTPUT,
  SECRET_RULE_COUNT,
} from "../lib/landing/copy"
import { cliDir, haveCli, source } from "./cli-checkout"
import { commandsIn } from "./support"

// What the page says, read from the Go source of the command line at the commit the page names. CI
// checks it out at that commit and sets COPS_CLI_DIR (test/ci.test.ts keeps the two in step). On a
// machine with no checkout these are skipped, and test/copy.test.ts is what runs. Nothing from the
// checkout is run: the files are read as text.
const run = haveCli ? describe : describe.skip

/** Every non-test Go file under a folder of the checkout, as one string. */
function goSource(folder: string): string {
  const files: string[] = []
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name)
      if (statSync(path).isDirectory()) walk(path)
      else if (name.endsWith(".go") && !name.endsWith("_test.go")) files.push(path)
    }
  }
  walk(join(cliDir, folder))
  return files.map((file) => readFileSync(file, "utf8")).join("\n")
}

run("the commands and flags on the page exist in the command line", () => {
  const builtin = () => source("internal/cli/builtin.go")

  it("only name commands that are built", () => {
    // The `handlers` map of builtin.go is the list of commands that run; every other leaf answers NOT_BUILT.
    const block = /var handlers = map\[Key\]handler\{([\s\S]*?)\n\}/.exec(builtin())?.[1] ?? ""
    const built = [...block.matchAll(/\{(?:Scope: Team(Blue|Red), )?Verb: "([a-z]+)"\}/g)].map((m) =>
      [m[1]?.toLowerCase(), m[2]].filter(Boolean).join(" "),
    )
    expect(built.sort()).toEqual(["blue check", "red check", "schema", "update", "version"])
    expect(builtin()).toContain('"NOT_BUILT"')
    for (const lang of ["en", "id"] as const) {
      for (const line of commandsIn(lang)) {
        const after = line.slice(line.lastIndexOf("cops ") + "cops ".length)
        expect(built.some((name) => after === name || after.startsWith(`${name} `)), line).toBe(true)
      }
    }
  })

  it("only name flags that the commands read", () => {
    const flags = new Set<string>()
    for (const file of ["internal/cli/check.go", "internal/cli/blue.go", "internal/cli/update.go"]) {
      for (const m of source(file).matchAll(/(?:StringVar|BoolVar|DurationVar)\(&[\w.]+, "([a-z-]+)"|set\.Bool\("([a-z-]+)"/g)) {
        flags.add(`--${m[1] ?? m[2]}`)
      }
    }
    expect([...flags].sort()).toEqual(["--advisories", "--data", "--history", "--only", "--skip", "--timeout"])
    for (const lang of ["en", "id"] as const) {
      for (const line of commandsIn(lang)) {
        for (const flag of line.match(/(?<=\s)--[a-z][a-z-]*/g) ?? []) expect(flags.has(flag), `${lang}: ${line}`).toBe(true)
      }
    }
  })

  it("name kinds that the blue team checks, and say which it does not", () => {
    const blue = source("internal/cli/blue.go")
    expect(blue).toContain("blueKinds   = []finding.Kind{finding.KindSecret, finding.KindDependency, finding.KindIaC, finding.KindWorkflow}")
    expect(blue).toContain("bluePlanned = []finding.Kind{finding.KindCode, finding.KindPackage, finding.KindLicense}")
    expect(source("internal/cli/red.go")).toContain("redPlanned = []finding.Kind{finding.KindWeb, finding.KindTLS}")
    const kinds = source("internal/finding/kind.go")
    for (const [constant, word] of [["KindSecret", "secret"], ["KindDependency", "dependency"], ["KindIaC", "iac"], ["KindWorkflow", "workflow"]]) {
      expect(kinds).toMatch(new RegExp(`${constant}\\s+Kind = "${word}"`))
    }
    // Naming a kind that is not built fails the run: it is asked for and not checked.
    expect(source("internal/cli/check.go")).toContain("A kind of the team that is not built may be named: it then fails")
  })

  it("keep --history to the secret kind, and read the history without running git", () => {
    expect(source("internal/cli/blue.go")).toContain("--history is for the secret kind")
    expect(goSource("internal")).not.toContain('"os/exec"')
    expect(goSource("cmd")).not.toContain('"os/exec"')
  })

  it("build the way the Makefile does, with the Go the module asks for", () => {
    expect(BUILD_COMMANDS[1]).toBe("cd cops && make build")
    expect(BUILD_COMMANDS[2]).toBe("./bin/cops version")
    const makefile = readFileSync(join(cliDir, "Makefile"), "utf8")
    expect(makefile).toMatch(/^build:\n\tgo build [^\n]*-o bin\/cops \.\/cmd\/cops$/m)
    expect(readFileSync(join(cliDir, "go.mod"), "utf8")).toMatch(new RegExp(`^go ${GO_VERSION.replace(".", "\\.")}$`, "m"))
  })
})

run("the numbers and the claims of the page are the command line's", () => {
  it("count the ports the red team asks about", () => {
    const probes = /var probes = \[\]probe\{([\s\S]*?)\n\}\n/.exec(source("internal/engine/exposure/probe.go"))?.[1] ?? ""
    const ports = [...probes.matchAll(/^\t\{(\d+),/gm)].map((m) => Number(m[1]))
    expect(ports).toHaveLength(RED_PORT_COUNT)
    // Redis, Docker and Elasticsearch are among them, and each is judged by whether it answers without a login.
    for (const port of [6379, 2375, 9200]) expect(ports).toContain(port)
    const probe = source("internal/engine/exposure/probe.go")
    expect(probe).toMatch(/\{6379, service\{name: "redis"[^\n]*only\(askRedis\)\}/)
    expect(probe).toMatch(/bytes\.HasPrefix\(b, \[\]byte\("\+PONG"\)\):\s*return noLogin/)
    expect(probe).toMatch(/\{2375, docker, tlsAfter, askDocker\}/)
    expect(probe).toMatch(/\{9200, elastic, tlsAfter, askHTTP\("\/",\s*match\{is: noLogin/)
  })

  it("count the built-in secret rules", () => {
    expect([...source("internal/engine/secret/default.toml").matchAll(/^\[\[rules\]\]/gm)]).toHaveLength(SECRET_RULE_COUNT)
    const toml = source("internal/engine/secret/default.toml")
    for (const id of ["aws-access-key-id", "gcp-api-key", "github-token", "slack-token", "private-key", "generic-secret-assignment"]) {
      expect(toml).toContain(`id = "${id}"`)
    }
  })

  it("read the five lockfiles, and fail instead of passing on the others", () => {
    expect(source("internal/cli/check.go")).toContain(`it reads ${LOCKFILES.slice(0, -1).join(", ")} and ${LOCKFILES.at(-1)}`)
    const scan = source("internal/engine/dependency/scan.go")
    for (const name of ["poetry.lock", "cargo.lock", "bun.lock"]) expect(scan).toContain(`"${name}": true`)
    expect(scan).toContain("if sum.Files == 0 && sum.Unsupported > 0 {\n\t\treturn nil, Summary{}, errUnsupported")
    expect(goSource("internal/engine/dependency")).toMatch(/"go\.mod"/)
  })

  it("fetch advisory data only when told to, from OSV, CISA and EPSS, and make no other network call", () => {
    const advisory = source("internal/advisory/advisory.go")
    expect(advisory).toContain("https://osv-vulnerabilities.storage.googleapis.com/Go/all.zip")
    expect(advisory).toContain("https://osv-vulnerabilities.storage.googleapis.com/npm/all.zip")
    expect(advisory).toContain("https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json")
    expect(advisory).toContain("https://epss.empiricalsecurity.com/")
    // Only the advisory fetch (cops update --data) and the red team's engine import the network.
    const importers = (folder: string) =>
      readdirSync(join(cliDir, folder), { recursive: true, encoding: "utf8" })
        .filter((name) => name.endsWith(".go") && !name.endsWith("_test.go"))
        .filter((name) => /^\s*"net(\/http)?"$/m.test(readFileSync(join(cliDir, folder, name), "utf8")))
        .map((name) => join(folder, name))
        .sort()
    expect([...importers("internal"), ...importers("cmd")]).toEqual([
      "internal/advisory/advisory.go",
      "internal/engine/exposure/exposure.go",
      "internal/engine/exposure/probe.go",
    ])
    // The blue team runs offline; the red team does not.
    expect(source("internal/cli/blue.go")).toContain("runCheck(TeamBlue, root, true,")
    expect(source("internal/cli/red.go")).toContain("runCheck(TeamRed, host, false,")
  })

  it("let a person confirm a host that is not the machine's own, and refuse an agent", () => {
    const red = source("internal/cli/red.go")
    expect(red).toContain("if c.agent || c.confirm == nil {")
    expect(red).toContain('return Result{}, out.NeedsPerson("looking at another machine needs a person at a terminal who says it is allowed")')
    // This machine's own address needs no permission: the host "localhost" or a loopback address.
    expect(red).toContain('return h, h == "localhost", true')
    expect(red).toContain("return a.String(), a.IsLoopback(), true")
    expect(source("internal/out/out.go")).toContain('"NEEDS_PERSON"')
    expect(source("cmd/cops/main.go")).toContain('os.Getenv("COPS_AGENT")')
  })

  it("end an answer with the exit code and the gate rules the page names", () => {
    expect(source("internal/out/out.go")).toContain("ExitGateFailed = 9")
    const gate = source("internal/gate/gate.go")
    for (const rule of ["kind-failed", "kind-incomplete", "kind-skipped", "secret-found", "severity-high", "known-exploited"]) {
      expect(gate).toContain(`"${rule}"`)
    }
    expect(gate).toContain("f.Severity >= finding.SeverityHigh")
    expect(source("internal/cli/builtin.go")).toContain("Every other leaf answers")
  })

  it("keep the home folder the page names", () => {
    expect(source("README.md")).toContain("`~/.cops` (or the folder `COPS_HOME` names)")
    expect(source("internal/home/home.go")).toContain("COPS_HOME")
  })
})

run("the sample on the page is the command line's own output", () => {
  // Each line of the sample, and the words of it that a person did not choose: the command line wrote them.
  const WORDS: [RegExp, string, string][] = [
    [/^blue team: FAILED \(secret-found, severity-high\)$/, "internal/cli/check.go", '"%s team: FAILED (%s)\\n"'],
    [/^high {5}secret {2}secret found by rule aws-access-key-id$/, "internal/finding/id.go", "secret found by rule"],
    [/^ {9}at settings\.ini:1$/, "internal/cli/check.go", '"         at %s\\n"'],
    [/^ {9}fix: remove the secret from the file and from git history, then revoke it and issue a new one$/, "internal/finding/id.go", "remove the secret from the file and from git history, then revoke it and issue a new one"],
    [/^high {5}iac {2}a RUN instruction pipes a download straight into a shell$/, "internal/engine/config/rules.go", "a RUN instruction pipes a download straight into a shell"],
    [/^ {9}at Dockerfile:2$/, "internal/cli/check.go", '"         at %s\\n"'],
    [/^ {9}fix: download the script to a file, check its hash, then run it$/, "internal/engine/config/rules.go", "download the script to a file, check its hash, then run it"],
    [/^dependency skipped: the engine needs the network and the run is offline$/, "internal/engine/engine.go", "the engine needs the network and the run is offline"],
    [/^note: dependency: no package was checked; run cops update --data once to fetch the public advisory data, or give a folder of OSV files with --advisories$/, "internal/cli/check.go", "dependency: no package was checked; run cops update --data once to fetch the public advisory data, or give a folder of OSV files with --advisories"],
    [/^not checked, not built yet: code, package, license$/, "internal/cli/check.go", '"not checked, not built yet: %s\\n"'],
  ]

  it("holds only lines that match what the command line prints, and its words are in the source", () => {
    for (const line of SAMPLE_OUTPUT) {
      if (line === "" || line === "...") continue
      const rule = WORDS.find(([pattern]) => pattern.test(line))
      expect(rule, `no rule for the sample line: ${line}`).toBeDefined()
      expect(source(rule![1]), line).toContain(rule![2])
    }
  })

  it("is the order of the command line: verdict, findings, kinds, notes, what is not built", () => {
    const text = source("internal/cli/check.go")
    const at = (needle: string) => text.indexOf(needle)
    expect(at('"%s team: FAILED (%s)\\n"')).toBeLessThan(at('"\\n%-8s %s  %s\\n"'))
    expect(at('"\\n%-8s %s  %s\\n"')).toBeLessThan(at('"note: %s\\n"'))
    expect(at('"note: %s\\n"')).toBeLessThan(at('"not checked, not built yet: %s\\n"'))
  })

  it("says the finding lines the way the command line does: severity padded to 8, then kind, two spaces, title", () => {
    expect(SAMPLE_OUTPUT.filter((line) => /^high /.test(line)).every((line) => /^high {5}\w+ {2}\S/.test(line))).toBe(true)
  })
})

run("the sentences about what is checked are true of the rules", () => {
  it("name the Dockerfile and workflow problems that rules.go reports", () => {
    const rules = source("internal/engine/config/rules.go")
    for (const text of [
      "the final stage of the Dockerfile runs as root",
      "a base image has no tag or the latest tag",
      "a RUN instruction pipes a download straight into a shell",
      "a pull_request_target workflow checks out the code of the pull request",
      "a script uses event text an outsider controls inside ${{ }}",
      "a job runs with the default or write-all token permissions",
    ]) {
      expect(rules, text).toContain(text)
    }
    expect(goSource("internal/engine/config")).toContain('".gitlab-ci.yml"')
  })
})
