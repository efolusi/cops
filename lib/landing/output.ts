/**
 * What the command line prints, shown on the page. Not copy: the words are the command line's own, so
 * they are the same in both languages. Every line is one of two things, and each block says which:
 *
 *  - "run": a real run of the command line built from the source at CHECKED_COMMIT, on a made-up
 *    folder (a fake key, a Dockerfile, a workflow, a Poetry lockfile, a made-up advisory file). The
 *    key is the example key of AWS's own documentation and its value is never printed.
 *  - "source": text the source prints and that was not run here (a red check needs a host, and no
 *    check is run against any host for this page). Each such line is read from the Go source.
 *
 * test/cli-source.test.ts finds every line below in the source at that commit and fails on a line
 * with no rule, so a line cannot be added by hand. A cut is a marker, never a silent drop: the
 * numbers in it are tied to the totals below.
 */
import { BUILD_COMMANDS, RED_PORT_COUNT, type TerminalId } from "./copy"

/** A line of output, or a marker for what was left out. The words of a marker are copy (`terminal`). */
export type OutLine = string | { cut: "findings" | "line" | "lines" | "rest"; n?: number }

export type Terminal = {
  /** Key of its label in the copy (`COPY[lang].terminals`). */
  id: TerminalId
  /** What a person types, one command per line. */
  commands: readonly string[]
  lines: readonly OutLine[]
  /** The exit code of the run, when it is known. */
  exit?: number
  origin: "run" | "source"
}

/** The made-up folder of the first run holds seven findings (a real count of that run). */
export const SAMPLE_FINDINGS_TOTAL = 7
/** The same folder, read for `--only iac,workflow`: six findings. */
export const CONFIG_FINDINGS_TOTAL = 6

export const SAMPLE_COMMAND = "cops blue check"

const SAMPLE_LINES: readonly OutLine[] = [
  "blue team: FAILED (secret-found, severity-high)",
  "",
  "critical workflow  a pull_request_target workflow checks out the code of the pull request",
  "         at .github/workflows/ci.yml:9",
  "         fix: use the pull_request event for untrusted code, or never build or run the checked-out head in pull_request_target",
  "",
  "high     secret  secret found by rule aws-access-key-id",
  "         at settings.ini:1",
  "         fix: remove the secret from the file and from git history, then revoke it and issue a new one",
  "",
  { cut: "findings", n: 5 },
  "",
  "secret     ok, files 3, allowed 1",
  "dependency skipped: the engine needs the network and the run is offline",
  "iac        ok, files 1",
  "workflow   ok, files 1",
  "note: secret: the git history was not checked, and a secret removed from a file is still in it; add --history",
  "note: dependency: no package was checked; run cops update --data once to fetch the public advisory data, or give a folder of OSV files with --advisories",
  "not checked, not built yet: code, package, license",
]

export const SAMPLE_OUTPUT = SAMPLE_LINES

export const SAMPLE: Terminal = { id: "sample", commands: [SAMPLE_COMMAND], lines: SAMPLE_LINES, exit: 9, origin: "run" }

/** One terminal for each kind of check, in the order of `COPY[lang].checks.rows`. */
export const CHECK_TERMINALS: readonly Terminal[] = [
  {
    id: "secret",
    commands: ["cops blue check --only secret --history"],
    lines: [
      "blue team: FAILED (secret-found, severity-high)",
      "",
      "high     secret  secret found by rule aws-access-key-id",
      "         at settings.ini:1 in commit 2ea57cc492615c1a09797a27a99947535d0ed44e",
      "         fix: remove the secret from the file and from git history, then revoke it and issue a new one",
      "",
      { cut: "lines", n: 2 },
    ],
    exit: 9,
    origin: "run",
  },
  {
    id: "dependency",
    commands: ["cops blue check --only dependency --advisories ../osv"],
    lines: [
      "blue team: FAILED (severity-high)",
      "",
      "high     dependency  example-pkg builds a command from untrusted input",
      "         at package-lock.json example-pkg 1.0.0",
      "         fix: upgrade to 1.0.1 or later",
      "",
      { cut: "lines", n: 2 },
    ],
    exit: 9,
    origin: "run",
  },
  {
    id: "config",
    commands: ["cops blue check --only iac,workflow"],
    lines: [
      "blue team: FAILED (severity-high)",
      "",
      "critical workflow  a pull_request_target workflow checks out the code of the pull request",
      "         at .github/workflows/ci.yml:9",
      "         fix: use the pull_request event for untrusted code, or never build or run the checked-out head in pull_request_target",
      "",
      { cut: "findings", n: 5 },
      "",
      { cut: "lines", n: 3 },
    ],
    exit: 9,
    origin: "run",
  },
  {
    id: "red",
    commands: ["cops red check staging.example.com"],
    lines: [
      "critical service  a Redis or Valkey store answers without a login",
      { cut: "line" },
      "         fix: close the port to everyone who does not need it, then turn on the login of the service; treat it as already visited and check it for changes",
    ],
    origin: "source",
  },
]

/** The question a person is asked before a red check goes to another host, with the answer line. */
export const PROMPT: Terminal = {
  id: "prompt",
  commands: ["cops red check staging.example.com"],
  lines: [
    `The red team will open one connection to each of ${RED_PORT_COUNT} ports of staging.example.com and ask what answers, and may open a second one, over TLS, to a port that gives no clear answer. It sends no login and changes nothing.`,
    "Go on only when the host is yours, or its owner allowed this test in writing.",
    "Type the host name to go on:",
  ],
  origin: "source",
}

/** What a program gets. The first answer is cut after the gate; the second is whole. */
export const AGENT_BLUE: Terminal = {
  id: "agentBlue",
  commands: ["COPS_AGENT=1 cops blue check"],
  lines: [
    '{"ok":true,"command":"blue check","data":{"team":"blue","gate":{"passed":false,"policy":"default","failed_rules":["secret-found","severity-high"]},"kinds":[',
    { cut: "rest" },
  ],
  exit: 9,
  origin: "run",
}

export const AGENT_RED: Terminal = {
  id: "agentRed",
  commands: ["COPS_AGENT=1 cops red check staging.example.com"],
  lines: [
    '{"ok":false,"command":"red check","error":{"code":"NEEDS_PERSON","message":"looking at another machine needs a person at a terminal who says it is allowed","hint":"stop and tell the user what you want to do and why; no flag lifts this stop for an agent"},"meta":{"contract":1,"version":"dev","duration_ms":0}}',
  ],
  exit: 6,
  origin: "run",
}

/** A project of Poetry lockfiles only: first with no advisory data on the machine, then with advisory files. */
export const NO_DATA: Terminal = {
  id: "noData",
  commands: ["cops blue check"],
  lines: [
    "blue team: passed",
    "",
    "secret     ok, files 2",
    "dependency skipped: the engine needs the network and the run is offline",
    "iac        ok, not_found 1",
    "workflow   ok, not_found 1",
    "note: dependency: no package was checked; run cops update --data once to fetch the public advisory data, or give a folder of OSV files with --advisories",
    "not checked, not built yet: code, package, license",
  ],
  exit: 0,
  origin: "run",
}

export const WITH_DATA: Terminal = {
  id: "withData",
  commands: ["cops blue check --advisories ../osv"],
  lines: [
    "blue team: FAILED (kind-failed)",
    "",
    "secret     ok, files 2",
    "dependency failed: the engine returned an error",
    "iac        ok, not_found 1",
    "workflow   ok, not_found 1",
    "note: dependency: packages were not checked; cops cannot read the lockfiles here (it reads go.mod, package-lock.json, npm-shrinkwrap.json, pnpm-lock.yaml and yarn.lock), or the advisory data is missing or damaged (cops update --data fetches it again), or the time was up",
    "not checked, not built yet: code, package, license",
  ],
  exit: 9,
  origin: "run",
}

export const BUILD: Terminal = { id: "build", commands: BUILD_COMMANDS, lines: [], origin: "run" }

/** Every terminal of the page, for the tests. */
export const TERMINALS: readonly Terminal[] = [SAMPLE, ...CHECK_TERMINALS, PROMPT, AGENT_BLUE, AGENT_RED, NO_DATA, WITH_DATA, BUILD]
