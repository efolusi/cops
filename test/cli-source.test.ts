import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { BUILD_COMMANDS, GO_VERSION, LOCKFILES, RED_PORT_COUNT, SECRET_RULE_COUNT } from "../lib/landing/copy"
import { AGENT_BLUE, AGENT_RED, TERMINALS } from "../lib/landing/output"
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

  it("read the five lockfiles, and count the others as not read", () => {
    expect(source("internal/cli/check.go")).toContain(`it reads ${LOCKFILES.slice(0, -1).join(", ")} and ${LOCKFILES.at(-1)}`)
    const scan = source("internal/engine/dependency/scan.go")
    for (const name of ["poetry.lock", "cargo.lock", "bun.lock"]) expect(scan).toContain(`"${name}": true`)
    expect(goSource("internal/engine/dependency")).toMatch(/"go\.mod"/)
  })

  // The page says what happens to a project whose lockfiles are all of another kind: with no
  // advisory data the dependency check is skipped and the gate can still pass; with the data the
  // engine fails and so does the gate; naming the kind fails it either way. Each step is read here.
  it("skip the dependency check with no advisory data, which a plain run does not count as a failure", () => {
    // No data: the engine says it needs the network (the data would have to be fetched) ...
    expect(source("internal/engine/dependency/dependency.go")).toContain('Network: e.pack == ""')
    // ... the blue team runs offline, and an offline run skips an engine that needs the network ...
    expect(source("internal/cli/blue.go")).toContain("runCheck(TeamBlue, root, true,")
    expect(source("internal/engine/runner.go")).toMatch(/if reg\.spec\.Network && opt\.Offline \{\s*ru\.status, ru\.reason = StatusSkipped, ReasonOffline/)
    // ... a skipped kind is not a failed one (the report fails only when nothing at all was checked) ...
    expect(source("internal/engine/report.go")).toMatch(/case StatusSkipped:\n\t\tdefault:\n\t\t\treturn true/)
    // ... and the gate counts a skipped kind only when it was named with --only.
    const gate = source("internal/gate/gate.go")
    expect(gate).toContain("fail(RuleSkipped, slices.ContainsFunc(r.Skipped(), func(k finding.Kind) bool { return slices.Contains(named, k) }))")
    expect(gate).toContain("fail(RuleFailed, r.Failed())")
    expect(source("internal/cli/check.go")).toContain("if f.only != \"\" {\n\t\tnamed = kinds")
  })

  it("fail the gate on a project of other lockfiles once the advisory data is there", () => {
    const scan = source("internal/engine/dependency/scan.go")
    expect(scan).toContain("if sum.Files == 0 && sum.Unsupported > 0 {\n\t\treturn nil, Summary{}, errUnsupported")
    expect(scan).toContain("errUnsupported   = errors.New(\"dependency engine: no lockfile was read, and the scan root has manifests or lockfiles the engine does not read\"")
    // An engine that returns an error is a failed kind, and a failed kind fails the gate.
    expect(source("internal/engine/report.go")).toContain("default:\n\t\t\treturn true")
    expect(source("internal/gate/gate.go")).toContain('RuleFailed     = "kind-failed"')
  })

  it("write that no other scanner is run or wrapped: the source never starts a program", () => {
    expect(goSource("internal")).not.toContain('"os/exec"')
    expect(goSource("cmd")).not.toContain('"os/exec"')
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

  it("ask the person on the terminal, say what it will do, and take the host name typed", () => {
    // The question: one connection to each port, maybe a second over TLS to a port with no clear
    // answer, no login, no change, and only a host that is yours or allowed in writing.
    expect(source("internal/cli/red.go")).toContain(
      "The red team will open one connection to each of %d ports of %s and ask what answers, and may open a second one, over TLS, to a port that gives no clear answer. It sends no login and changes nothing.\\nGo on only when the host is yours, or its owner allowed this test in writing.",
    )
    const confirm = source("cmd/cops/confirm.go")
    expect(confirm).toContain('"%s\\nType the host name to go on: "')
    // It asks on the terminal itself, not on stdin, and the answer is the host name.
    expect(confirm).toContain('os.OpenFile("/dev/tty", os.O_RDWR, 0)')
    expect(confirm).toContain("strings.TrimSpace(line) == host")
    // The count in the question is the number of ports in the list, which the page states.
    expect(source("internal/engine/exposure/probe.go")).toMatch(/\{2375, docker, tlsAfter, askDocker\}/)
    // A port that gives no clear answer is tried again over TLS: that is the second connection.
    expect(source("internal/engine/exposure/probe.go")).toContain("tryTLS                 // no clear answer, so it may speak TLS")
    expect(source("internal/engine/exposure/probe.go")).toContain("tlsAfter        // plain first; when that gives no clear answer, the same again over TLS")
  })

  it("print the finding of a red check the way the page shows it", () => {
    const exposure = source("internal/engine/exposure/exposure.go")
    expect(exposure).toContain('rule, title = svc.name+"-no-login", svc.title+" answers without a login"')
    expect(exposure).toContain('fix = "close the port to everyone who does not need it, then turn on the login of the service; treat it as already visited and check it for changes"')
    // A host on the internet is the farthest: the severity is the highest of its three levels, capped by the service's own.
    expect(exposure).toContain("sev = [...]finding.Severity{finding.SeverityMedium, finding.SeverityHigh, finding.SeverityCritical}[n]")
    expect(exposure).toMatch(/internet\s+\/\/ everything else/)
    expect(source("internal/engine/exposure/probe.go")).toContain('service{name: "redis", title: "a Redis or Valkey store", most: finding.SeverityCritical}')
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

run("the output on the page is the command line's own", () => {
  // Each line of output, and the words of it that a person did not choose: the command line wrote
  // them. A line with no rule fails, so a line cannot be added by hand. The made-up advisory file is
  // the one input that is the page's own: its summary is the title of the finding it gives.
  const ADVISORY = { id: "EXAMPLE-0001", summary: "example-pkg builds a command from untrusted input", package: "example-pkg", version: "1.0.0", fixed: "1.0.1" }
  const COUNT = /^(secret|dependency|iac|workflow) +(ok|skipped|failed)(: .+|(, [a-z_]+ \d+)*)$/
  const WORDS: [RegExp, string, string][] = [
    [/^blue team: FAILED \([a-z-]+(, [a-z-]+)*\)$/, "internal/cli/check.go", '"%s team: FAILED (%s)\\n"'],
    [/^blue team: passed$/, "internal/cli/check.go", '"%s team: passed\\n"'],
    [/^(critical|high) {1,6}workflow {2}a pull_request_target workflow checks out the code of the pull request$/, "internal/engine/config/rules.go", "a pull_request_target workflow checks out the code of the pull request"],
    [/^ {9}at \.github\/workflows\/ci\.yml:\d+$/, "internal/cli/check.go", '"         at %s\\n"'],
    [/^ {9}fix: use the pull_request event for untrusted code, or never build or run the checked-out head in pull_request_target$/, "internal/engine/config/rules.go", "use the pull_request event for untrusted code, or never build or run the checked-out head in pull_request_target"],
    [/^high {5}secret {2}secret found by rule aws-access-key-id$/, "internal/finding/id.go", "secret found by rule"],
    [/^ {9}at settings\.ini:1( in commit [0-9a-f]{40})?$/, "internal/cli/check.go", '" in commit " + l.Commit'],
    [/^ {9}fix: remove the secret from the file and from git history, then revoke it and issue a new one$/, "internal/finding/id.go", "remove the secret from the file and from git history, then revoke it and issue a new one"],
    [/^high {5}iac {2}a RUN instruction pipes a download straight into a shell$/, "internal/engine/config/rules.go", "a RUN instruction pipes a download straight into a shell"],
    [/^ {9}at Dockerfile:2$/, "internal/cli/check.go", '"         at %s\\n"'],
    [/^ {9}fix: download the script to a file, check its hash, then run it$/, "internal/engine/config/rules.go", "download the script to a file, check its hash, then run it"],
    [new RegExp(`^high {5}dependency {2}${ADVISORY.summary}$`), "internal/engine/dependency/scan.go", "Title:      a.title,"],
    [new RegExp(`^ {9}at package-lock\\.json ${ADVISORY.package} ${ADVISORY.version.replaceAll(".", "\\.")}$`), "internal/cli/check.go", "strings.TrimSpace(l.Package+\" \"+l.Version)"],
    [new RegExp(`^ {9}fix: upgrade to ${ADVISORY.fixed.replaceAll(".", "\\.")} or later$`), "internal/engine/dependency/text.go", '"upgrade to " + fixed + " or later"'],
    [/^critical service {2}a Redis or Valkey store answers without a login$/, "internal/engine/exposure/exposure.go", 'svc.title+" answers without a login"'],
    [/^ {9}fix: close the port to everyone who does not need it, then turn on the login of the service; treat it as already visited and check it for changes$/, "internal/engine/exposure/exposure.go", "close the port to everyone who does not need it, then turn on the login of the service; treat it as already visited and check it for changes"],
    [COUNT, "internal/cli/check.go", '"%-10s %s"'],
    [/^dependency skipped: the engine needs the network and the run is offline$/, "internal/engine/engine.go", "the engine needs the network and the run is offline"],
    [/^dependency failed: the engine returned an error$/, "internal/engine/engine.go", "the engine returned an error"],
    [/^note: secret: the git history was not checked, and a secret removed from a file is still in it; add --history$/, "internal/cli/blue.go", "secret: the git history was not checked, and a secret removed from a file is still in it; add --history"],
    [/^note: dependency: no package was checked; run cops update --data once to fetch the public advisory data, or give a folder of OSV files with --advisories$/, "internal/cli/check.go", "dependency: no package was checked; run cops update --data once to fetch the public advisory data, or give a folder of OSV files with --advisories"],
    [/^note: dependency: packages were not checked; cops cannot read the lockfiles here \(it reads go\.mod, package-lock\.json, npm-shrinkwrap\.json, pnpm-lock\.yaml and yarn\.lock\), or the advisory data is missing or damaged \(cops update --data fetches it again\), or the time was up$/, "internal/cli/check.go", "dependency: packages were not checked; cops cannot read the lockfiles here (it reads go.mod, package-lock.json, npm-shrinkwrap.json, pnpm-lock.yaml and yarn.lock), or the advisory data is missing or damaged (cops update --data fetches it again), or the time was up"],
    [/^not checked, not built yet: code, package, license$/, "internal/cli/check.go", '"not checked, not built yet: %s\\n"'],
    // What the red team's question and answer line say (red.go, confirm.go): the count is the page's own constant.
    [new RegExp(`^The red team will open one connection to each of ${RED_PORT_COUNT} ports of staging\\.example\\.com and ask what answers, and may open a second one, over TLS, to a port that gives no clear answer\\. It sends no login and changes nothing\\.$`), "internal/cli/red.go", "The red team will open one connection to each of %d ports of %s and ask what answers, and may open a second one, over TLS, to a port that gives no clear answer. It sends no login and changes nothing."],
    [/^Go on only when the host is yours, or its owner allowed this test in writing\.$/, "internal/cli/red.go", "Go on only when the host is yours, or its owner allowed this test in writing."],
    [/^Type the host name to go on:$/, "cmd/cops/confirm.go", "Type the host name to go on: "],
  ]

  it("holds only lines that match what the command line prints, and its words are in the source", () => {
    for (const terminal of TERMINALS) {
      for (const line of terminal.lines) {
        if (typeof line !== "string" || line === "" || line.startsWith("{")) continue
        const rule = WORDS.find(([pattern]) => pattern.test(line))
        expect(rule, `no rule for the line of ${terminal.id}: ${line}`).toBeDefined()
        expect(source(rule![1]), `${terminal.id}: ${line}`).toContain(rule![2])
      }
    }
  })

  it("counts only what the command line counts", () => {
    const engine = source("internal/engine/engine.go")
    for (const terminal of TERMINALS) {
      for (const line of terminal.lines) {
        if (typeof line !== "string" || !COUNT.test(line)) continue
        for (const m of line.matchAll(/, ([a-z_]+) \d+/g)) expect(engine, `${terminal.id}: ${m[1]}`).toContain(`Count = "${m[1]}"`)
      }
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
    for (const terminal of TERMINALS) {
      const heads = terminal.lines.filter((line): line is string => typeof line === "string" && /^(critical|high|medium|low|info) /.test(line))
      for (const line of heads) expect(line, terminal.id).toMatch(/^(critical|high|medium|low|info) +\w+ {2}\S/)
      for (const line of heads) expect(line, terminal.id).toMatch(/^.{8} \S/)
    }
  })

  it("gives each block the exit code of its run: 9 for a failed gate, 0 for a passed one, 6 for a stop that needs a person", () => {
    const out = source("internal/out/out.go")
    expect(out).toContain("ExitPolicy     = 6")
    expect(out).toContain("ExitGateFailed = 9")
    for (const terminal of TERMINALS) {
      const first = terminal.lines.find((line): line is string => typeof line === "string")
      if (terminal.exit === 0) expect(first, terminal.id).toBe("blue team: passed")
      if (terminal.exit === 9) expect(first, terminal.id).toMatch(/^(blue team: FAILED|\{"ok":true)/)
    }
    expect(AGENT_RED.exit).toBe(6)
    expect(AGENT_BLUE.exit).toBe(9)
  })

  it("prints the answer to a program as the envelope and the check data of the source, in their order", () => {
    // The keys of the envelope, of the data of a check and of the gate, in the order the source declares them.
    const tags = (file: string, type: string) => {
      const block = new RegExp(`type ${type} struct \\{([\\s\\S]*?)\\n\\}`).exec(source(file))?.[1] ?? ""
      return [...block.matchAll(/json:"([a-z_]+)/g)].map((m) => m[1])
    }
    const envelope = tags("internal/out/out.go", "Envelope")
    const check = tags("internal/cli/check.go", "checkData")
    const gate = tags("internal/gate/gate.go", "Verdict")
    expect(envelope).toEqual(["ok", "command", "data", "error", "meta"])
    expect(check.slice(0, 3)).toEqual(["team", "gate", "kinds"])
    expect(gate).toEqual(["passed", "policy", "failed_rules"])
    const blue = String(AGENT_BLUE.lines[0])
    const parsed = JSON.parse(blue + "]}}")
    expect(Object.keys(parsed)).toEqual(envelope.slice(0, 3))
    expect(Object.keys(parsed.data)).toEqual(check.slice(0, 3))
    expect(Object.keys(parsed.data.gate)).toEqual(gate)
    expect(parsed.data.gate).toEqual({ passed: false, policy: "default", failed_rules: ["secret-found", "severity-high"] })
    // The stop for an agent: its code, its message and its hint are the source's own.
    const red = JSON.parse(String(AGENT_RED.lines[0]))
    expect(Object.keys(red)).toEqual(["ok", "command", "error", "meta"])
    expect(red.error.code).toBe("NEEDS_PERSON")
    expect(source("internal/cli/red.go")).toContain(`"${red.error.message}"`)
    expect(source("internal/out/out.go")).toContain(`return "${red.error.hint}"`)
    expect(Object.keys(red.meta)).toEqual(tags("internal/out/out.go", "Meta").slice(0, 3))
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
