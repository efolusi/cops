import { existsSync, readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { COPS_VERSION } from "../lib/site/version"
import { CI_WORKFLOW, haveBin, mustHaveBin } from "./cli-binary"

// CI downloads the release of the command line the pages describe, so the test that runs it
// (test/cli-contract.test.ts) runs on every pull request. The version is written once, in lib/site/version.ts;
// the workflow reads it from there.
const ci = readFileSync(".github/workflows/ci.yml", "utf8")
const deploy = readFileSync(".github/workflows/deploy.yml", "utf8")

/** Each step of the job starts with six spaces and a dash. */
const stepsOf = (workflow: string) => workflow.split(/\n(?= {6}- )/)
const steps = stepsOf(ci)
const download = steps.find((step) => /name: Download the cops release/.test(step)) ?? ""
const testStep = steps.find((step) => /run:\s*pnpm test\b/.test(step)) ?? ""

describe("the CI step that downloads the command line", () => {
  it("reads the version from lib/site/version.ts, the one place it is written", () => {
    expect(download, "no download step in ci.yml").not.toBe("")
    expect(download).toContain("lib/site/version.ts")
    expect(readFileSync("lib/site/version.ts", "utf8")).toContain(`export const COPS_VERSION = "${COPS_VERSION}"`)
    expect(COPS_VERSION).toMatch(/^v\d+\.\d+\.\d+(-rc\.\d+)?$/)
    // no other workflow line names a version of the command line
    expect(ci).not.toMatch(/sgnd\/cops\/releases\/download\/v\d/)
  })

  it("downloads the release archive over HTTPS and checks it against the release's checksums.txt", () => {
    expect(download).toContain("https://github.com/sgnd/cops/releases/download/$version")
    expect(download).toMatch(/curl --proto '=https' --tlsv1\.2 -fsSLO "\$base\/cops_linux_amd64\.tar\.gz"/)
    expect(download).toMatch(/curl --proto '=https' --tlsv1\.2 -fsSLO "\$base\/checksums\.txt"/)
    expect(download).toMatch(/sha256sum --ignore-missing --strict -c checksums\.txt/)
    expect(download.indexOf("sha256sum")).toBeLessThan(download.indexOf("tar "))
  })

  it("pins every action by its commit", () => {
    for (const workflow of [ci, deploy]) {
      for (const step of stepsOf(workflow).filter((s) => /uses:/.test(s))) {
        expect(step).toMatch(/uses:\s*[\w./-]+@[0-9a-f]{40}\b/)
      }
    }
  })

  it("points COPS_BIN of `pnpm test` at the program it unpacked, before the tests run", () => {
    expect(testStep).toMatch(/COPS_BIN:\s*\$\{\{ github\.workspace \}\}\/cops-cli\/cops\s*$/m)
    expect(steps.indexOf(download)).toBeLessThan(steps.indexOf(testStep))
  })

  it("keeps the download out of the tests, the linter, the type check and git", () => {
    expect(readFileSync("vitest.config.ts", "utf8")).toContain(`"cops-cli/**"`)
    expect(readFileSync("eslint.config.js", "utf8")).toContain(`"cops-cli/**"`)
    expect(JSON.parse(readFileSync("tsconfig.json", "utf8")).exclude).toContain("cops-cli")
    expect(readFileSync(".gitignore", "utf8")).toMatch(/^cops-cli\/$/m)
  })
})

describe("the guard that demands the download", () => {
  it("fires only in the workflow that has the download: CI_WORKFLOW is the name of ci.yml", () => {
    expect(/^name:\s*(.+?)\s*$/m.exec(ci)?.[1]).toBe(CI_WORKFLOW)
    // The Deploy workflow runs `pnpm test` with no download; its name must not be the guard's.
    expect(/^name:\s*(.+?)\s*$/m.exec(deploy)?.[1]).not.toBe(CI_WORKFLOW)
    expect(deploy).not.toMatch(/releases\/download/)
  })

  it("has the program when it is the CI workflow, so the contract test does not skip", () => {
    if (mustHaveBin) expect(haveBin, `COPS_BIN=${process.env.COPS_BIN}`).toBe(true)
    else expect(true).toBe(true)
  })
})

describe("the workflows", () => {
  it("deploy only from a v* tag on main, in the Worker's own repository, behind the production environment", () => {
    expect(deploy).toMatch(/on:\s*\n\s*push:\s*\n\s*tags:\s*\['v\*'\]\s*\n\s*workflow_dispatch:/)
    expect(deploy).not.toMatch(/pull_request/)
    expect(deploy).toContain("github.repository == 'efolusi/cops'")
    expect(deploy).toContain("environment: production")
    expect(deploy).toContain("group: cops-deploy")
  })

  it("run the checks of the site, on a GitHub-hosted runner", () => {
    for (const command of ["pnpm test", "pnpm lint", "pnpm run build"]) expect(ci).toContain(`- run: ${command}`)
    expect(ci).toContain("runs-on: ubuntu-latest")
    expect(ci).toContain("group: cops-ci-")
  })

  it("name only this product: nothing is left of the site they were copied from", () => {
    for (const file of [".github/workflows/ci.yml", ".github/workflows/deploy.yml", "wrangler.jsonc", "package.json"]) {
      expect(readFileSync(file, "utf8"), file).not.toMatch(/kongkow|cuwan/i)
    }
    expect(existsSync("public/sdk")).toBe(false)
  })
})
