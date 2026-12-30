/**
 * What the command line prints, as the pages show it: runs of the release COPS_VERSION (lib/site/version.ts) on
 * the made-up folder of a small shop (a settings file with AWS's documented example key, a Dockerfile, a GitHub
 * Actions workflow and a package.json; test/shop.ts writes it), with no advisory data, and its help text. The
 * words are the command line's own, in English on both languages' pages. A line left out is marked by a line that
 * holds only CUT, or a CUT inside a line; nothing else is changed. test/cli-contract.test.ts runs the release
 * and compares every line.
 *
 * A line is a list of [class, text]: the class colours it on the code surface (app/globals.css, .term).
 */
export type Seg = [cls: "" | "c" | "m" | "crit" | "high" | "med" | "fail" | "pass" | "q" | "exit" | "exit ok", text: string]
export type Line = Seg[]

export const CUT = "…"
const cut: Line = [["m", CUT]]
const plain = (t: string): Line => [["", t]]
const muted = (t: string): Line => [["m", t]]

/** `cops blue check` in the shop's folder, no advisory data on the machine: exit 9. */
export const BLUE_CHECK: Line[] = [
  [["c", "cops blue check"]],
  [["fail", "blue team: FAILED (kind-skipped, secret-found, severity-high)"]],
  [],
  [["crit", "critical"], ["", " workflow  a pull_request_target workflow checks out the code of the pull request"]],
  [["", "         "], ["m", "at .github/workflows/ci.yml:9"]],
  [["", "         "], ["m", "fix: use the pull_request event for untrusted code, or never build or run the checked-out head in pull_request_target"]],
  [],
  [["high", "high"], ["", "     iac  a RUN instruction pipes a download straight into a shell"]],
  [["", "         "], ["m", "at Dockerfile:4"]],
  [["", "         "], ["m", "fix: download the script to a file, check its hash, then run it"]],
  [],
  [["high", "high"], ["", "     secret  secret found by rule aws-access-key-id"]],
  [["", "         "], ["m", "at settings.ini:2"]],
  [["", "         "], ["m", "fix: remove the secret from the file and from git history, then revoke it and issue a new one"]],
  [],
  [["med", "medium"], ["", "   iac  the final stage of the Dockerfile runs as root"]],
  [["med", "medium"], ["", "   workflow  a job runs with the default or write-all token permissions: test"]],
  [["med", "medium"], ["", "   iac  a base image has no tag or the latest tag: node:latest"]],
  [],
  plain("secret     ok, files 4, allowed 1"),
  plain("dependency skipped: the engine needs the network and the run is offline"),
  plain("iac        ok, files 1"),
  plain("workflow   ok, files 1"),
  muted("not checked (coming soon): code, package, license"),
  [["exit", "exit 9"]],
]

/** The same folder for a program, the package check left out on purpose: exit 9 (the gate rules in the JSON). */
export const AGENT_BLUE: Line[] = [
  [["c", "COPS_AGENT=1 cops blue check --skip dependency"]],
  [
    ["", '{"ok":true,"command":"blue check","data":{"team":"blue","gate":{"passed":false,"policy":"default","failed_rules":["secret-found","severity-high"]},"kinds":['],
    ["m", CUT],
  ],
]

/** A red check of another host, asked for by a program: exit 6. */
export const AGENT_RED: Line[] = [
  [["c", "COPS_AGENT=1 cops red check staging.example.com"]],
  [
    ["", '{"ok":false,"command":"red check","error":{"code":"'],
    ["q", "NEEDS_PERSON"],
    ["", '","message":"looking at another machine needs a person: save a scoped permission with cops red grant add, or run this at a terminal","hint":"stop and tell the user what you want to do and why; no flag lifts this stop for an agent"},"meta":{'],
    ["m", CUT],
    ["", "}}"],
  ],
]

/** The same answer, cut short, as the security page shows it. */
export const AGENT_RED_SHORT: Line[] = [
  [["c", "COPS_AGENT=1 cops red check staging.example.com"]],
  [["", '{"ok":false,"command":"red check","error":{"code":"'], ["q", "NEEDS_PERSON"], ["", '", '], ["m", CUT], ["", "}}"]],
]

/** What a red check of another host says before it sends anything, at a terminal; the caret waits for the name. */
export const RED_QUESTION: Line[] = [
  [["c", "cops red check staging.example.com"]],
  plain(
    "The red team will open one connection to each of 18 ports of staging.example.com and ask what answers, and may open a second one, over TLS, to a port that gives no clear answer. It also opens a few connections to the HTTPS service to read its TLS settings and response headers. It sends no login and changes nothing.",
  ),
  plain("Go on only when the host is yours, or its owner allowed this test in writing."),
  [["q", "Type the host name to go on: "]],
]

/** `cops schema --coming-soon`: eight of its lines, picked; the bar of the block says that it is a pick. */
export const SCHEMA_COMING_SOON: Line[] = [
  [["c", "cops schema --coming-soon"]],
  [["", "change     blue project git hook install  "], ["m", "(coming soon)"]],
  [["", "change     blue image docker check  "], ["m", "(coming soon)"]],
  [["", "change     blue cloud aws check  "], ["m", "(coming soon)"]],
  [["", "change     blue cluster kubernetes check  "], ["m", "(coming soon)"]],
  [["", "person     waiver finding create  "], ["m", "(coming soon)"]],
  [["", "change     report sbom create  "], ["m", "(coming soon)"]],
  [["", "safety     agent mcp start  "], ["m", "(coming soon)"]],
  cut,
]

/** `cops blue check --help`, whole. */
export const BLUE_HELP: Line[] = [
  [["c", "cops blue check --help"]],
  plain("usage: cops blue check [FOLDER] [flags]"),
  plain("tier: change"),
  [],
  plain("flags:"),
  plain("  --advisories FOLDER  look packages up in this FOLDER of OSV files, in place of the data cops update --data fetched"),
  plain("  --history            check every version of every file in the git history as well"),
  plain("  --only KINDS         check only these KINDS, separated by commas"),
  plain("  --skip KINDS         leave these KINDS out, separated by commas"),
  plain("  --timeout DURATION   give each engine at most this DURATION, such as 90s or 5m (default 10m0s)"),
]

/** The plain text of a line, as the command line printed it. */
export const textOf = (line: Line) => line.map(([, t]) => t).join("")
