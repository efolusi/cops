import { describe, expect, it } from "vitest"
import { COMPARE, PROOFS } from "../lib/site/copy/compare"
import { COPS_VERSION, LANGS } from "../lib/site/i18n"
import { renderPage } from "./pages"

// Each thing the compare page says Cops does links the test of sgnd/cops that shows it, at the release the page
// describes. The names and lines are read from that release in CI, where the network is present; when COPS_VERSION
// moves and a test moved with it, this names the line to change in PROOFS (lib/site/copy/compare.ts).
const all = [...PROOFS.with, ...PROOFS.jobs, PROOFS.next].flat()

describe("the claims of the compare page", () => {
  it("each have a proof: every point and every job", () => {
    for (const list of [...PROOFS.with, ...PROOFS.jobs, PROOFS.next]) expect(list.length).toBeGreaterThan(0)
    for (const lang of LANGS) {
      expect(PROOFS.with, lang).toHaveLength(COMPARE[lang].two.with.points.length)
      expect(PROOFS.jobs, lang).toHaveLength(COMPARE[lang].jobs.rows.length)
    }
  })

  it("link it at the release the page describes, and the list of what Cops will not do", () => {
    for (const lang of LANGS) {
      const html = renderPage("compare", lang)
      const base = `https://github.com/sgnd/cops/blob/${COPS_VERSION}`
      for (const p of all) {
        const name = "test" in p ? `${COMPARE[lang].test} ${p.test}` : `${COMPARE[lang].code} ${p.file}`
        expect(html, lang).toContain(`href="${base}/${p.file}#L${p.line}">${name}</a>`)
      }
      expect(html, lang).toContain(`href="${base}/docs/plan.md#what-cops-will-not-do"`)
    }
  })

  it("say that a scanner that failed is reported as failed, beside the test that pins it", () => {
    expect(COMPARE.en.two.with.points[0]).toBe("A scanner that failed is reported as failed, never as clean")
    expect(PROOFS.with[0][0]).toMatchObject({ file: "internal/engine/engine_test.go", test: "TestFailures" })
  })
})

describe("a red check of another host, on the compare page", () => {
  it("names both ways a person allows it, and what an active check needs", () => {
    const en = COMPARE.en.two.with.points.join("\n")
    expect(en).toMatch(/Without a saved permission.*asks a person first/)
    expect(en).toMatch(/With a permission a person saved.*runs without asking/)
    expect(en).toMatch(/active check stops when the saved permission is not marked active/)
    const id = COMPARE.id.two.with.points.join("\n")
    expect(id).toMatch(/Tanpa izin yang tersimpan.*bertanya dulu/)
    expect(id).toMatch(/Dengan izin yang disimpan.*tanpa bertanya/)
    expect(id).toMatch(/Pemeriksaan aktif berhenti/)
    for (const lang of LANGS) expect(renderPage("compare", lang)).not.toMatch(/waits for a person|menunggu manusia/)
  })
})

describe("the words of the compare page", () => {
  it("name no side of the table: it is stacked on a narrow screen", () => {
    for (const lang of LANGS) expect(renderPage("compare", lang)).not.toMatch(/right column|left column|on the right|kolom kanan|kolom kiri|sebelah kanan/i)
  })
})

const inCI = process.env.CI ? describe : describe.skip

inCI(`the tests of cops ${COPS_VERSION} the compare page links`, () => {
  it("are at the line the link names", async () => {
    for (const file of new Set(all.map((p) => p.file))) {
      const res = await fetch(`https://raw.githubusercontent.com/sgnd/cops/${COPS_VERSION}/${file}`)
      expect(res.status, file).toBe(200)
      const lines = (await res.text()).split("\n")
      for (const p of all.filter((x) => x.file === file)) expect(lines[p.line - 1], `${file}:${p.line}`).toContain("test" in p ? `func ${p.test}(` : p.words)
    }
  }, 60_000)

  it("stand beside the plan's list of what Cops will not do", async () => {
    const res = await fetch(`https://raw.githubusercontent.com/sgnd/cops/${COPS_VERSION}/docs/plan.md`)
    expect(await res.text()).toMatch(/^### What Cops will not do$/m)
  }, 60_000)
})
