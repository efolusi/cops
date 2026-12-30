import { describe, expect, it } from "vitest"
import { COMPARE, PROOFS } from "../lib/site/copy/compare"
import { COPS_VERSION, LANGS } from "../lib/site/i18n"
import { renderPage } from "./pages"

// Each thing the compare page says Cops does links the test of sgnd/cops that shows it, at the release the page
// describes. The names and lines are read from that release in CI, where the network is present; when COPS_VERSION
// moves and a test moved with it, this names the line to change in PROOFS (lib/site/copy/compare.ts).
const all = [...PROOFS.with, ...PROOFS.jobs, PROOFS.next]

describe("the claims of the compare page", () => {
  it("each have a test: one per point, one per job", () => {
    for (const lang of LANGS) {
      expect(PROOFS.with, lang).toHaveLength(COMPARE[lang].two.with.points.length)
      expect(PROOFS.jobs, lang).toHaveLength(COMPARE[lang].jobs.rows.length)
    }
  })

  it("link that test at the release the page describes, and the list of what Cops will not do", () => {
    for (const lang of LANGS) {
      const html = renderPage("compare", lang)
      const base = `https://github.com/sgnd/cops/blob/${COPS_VERSION}`
      for (const { file, line, test } of all) expect(html, lang).toContain(`href="${base}/${file}#L${line}">${COMPARE[lang].test} ${test}</a>`)
      expect(html, lang).toContain(`href="${base}/docs/plan.md#what-cops-will-not-do"`)
    }
  })

  it("say that a scanner that failed is reported as failed, beside the test that pins it", () => {
    expect(COMPARE.en.two.with.points[0]).toBe("A scanner that failed is reported as failed, never as clean")
    expect(PROOFS.with[0]).toMatchObject({ file: "internal/engine/engine_test.go", test: "TestFailures" })
  })
})

const inCI = process.env.CI ? describe : describe.skip

inCI(`the tests of cops ${COPS_VERSION} the compare page links`, () => {
  it("are at the line the link names", async () => {
    for (const file of new Set(all.map((p) => p.file))) {
      const res = await fetch(`https://raw.githubusercontent.com/sgnd/cops/${COPS_VERSION}/${file}`)
      expect(res.status, file).toBe(200)
      const lines = (await res.text()).split("\n")
      for (const p of all.filter((x) => x.file === file)) expect(lines[p.line - 1], `${file}:${p.line}`).toContain(`func ${p.test}(`)
    }
  }, 60_000)

  it("stand beside the plan's list of what Cops will not do", async () => {
    const res = await fetch(`https://raw.githubusercontent.com/sgnd/cops/${COPS_VERSION}/docs/plan.md`)
    expect(await res.text()).toMatch(/^### What Cops will not do$/m)
  }, 60_000)
})
