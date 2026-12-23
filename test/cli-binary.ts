import { spawnSync } from "node:child_process"
import { closeSync, existsSync, mkdtempSync, openSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

/**
 * The release of the command line the pages describe (COPS_VERSION, lib/site/version.ts). CI downloads it,
 * checks it against the release's checksums.txt and sets COPS_BIN (.github/workflows/ci.yml); by hand, point
 * COPS_BIN at a cops you built. On a machine with neither the tests that run it are skipped.
 *
 * Only the CI workflow downloads it. The Deploy workflow runs `pnpm test` too and has no download, so the guard
 * that demands the program must not fire there: it asks for the name of the workflow, not only for GitHub
 * Actions. test/ci.test.ts ties CI_WORKFLOW to the `name:` line of .github/workflows/ci.yml.
 */
export const CI_WORKFLOW = "CI"

export const copsBin = process.env.COPS_BIN ?? ""
export const haveBin = Boolean(copsBin && existsSync(copsBin))

/** True only in the CI workflow, where the program must be there. */
export const mustHaveBin = process.env.GITHUB_ACTIONS === "true" && process.env.GITHUB_WORKFLOW === CI_WORKFLOW

/** A home of its own for every run: no advisory data, no key, nothing of the machine's own ~/.cops. */
const home = () => mkdtempSync(join(tmpdir(), "cops-site-home-"))
/** The environment of a run: only the path, its own home, and what the run adds. */
const envOf = (extra: Record<string, string>): NodeJS.ProcessEnv => ({ PATH: process.env.PATH ?? "", COPS_HOME: home(), NODE_ENV: "test", ...extra })

export type Run = { status: number; stdout: string; stderr: string }

/** Runs cops as a program (stdout is a pipe), so it answers in JSON. Nothing is sent anywhere by the commands used. */
export function runJson(args: string[], cwd: string): Run {
  const r = spawnSync(copsBin, args, { cwd, encoding: "utf8", env: envOf({ COPS_AGENT: "1" }), timeout: 60_000 })
  return { status: r.status ?? -1, stdout: r.stdout, stderr: r.stderr }
}

/**
 * Runs cops at a terminal, as a person sees it, through `script` (util-linux on the CI runner, BSD on a Mac),
 * with `input` typed in. Returns what the terminal showed, without carriage returns. The input comes from a
 * file: BSD `script` cannot read a pipe that Node makes (it is a socket on macOS).
 */
export function runAtTerminal(args: string[], cwd: string, input = ""): Run {
  const quoted = [copsBin, ...args].map((a) => `'${a.replace(/'/g, `'\\''`)}'`).join(" ")
  const argv = process.platform === "darwin" ? ["-q", "/dev/null", copsBin, ...args] : ["-qec", quoted, "/dev/null"]
  const file = join(mkdtempSync(join(tmpdir(), "cops-site-tty-")), "input")
  writeFileSync(file, input)
  const fd = openSync(file, "r")
  const r = spawnSync("script", argv, { cwd, stdio: [fd, "pipe", "pipe"], encoding: "utf8", env: envOf({ TERM: "dumb" }), timeout: 60_000 })
  closeSync(fd)
  const clean = (s: string) =>
    s
      .replace(/\r/g, "")
      .replace(/^\^D\x08*/gm, "")
      .replace(/\x1b\[[0-9;?]*[A-Za-z]/g, "")
  return { status: r.status ?? -1, stdout: clean(r.stdout ?? ""), stderr: clean(r.stderr ?? "") }
}
