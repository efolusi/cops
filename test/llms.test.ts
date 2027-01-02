import { describe, expect, it } from "vitest"
import { buildLlms, buildLlmsFull } from "../lib/seo/llms"
import { GET as llms } from "../app/llms.txt/route"
import { GET as llmsFull } from "../app/llms-full.txt/route"
import { COPS_VERSION } from "../lib/site/i18n"

describe("llms.txt", () => {
  const text = buildLlms()

  it("names cops, the facts, the holder and the source, built from the site's own source", () => {
    expect(text).toMatch(/^# Cops/)
    expect(text).toContain("AGPL-3.0")
    expect(text).toContain("macOS, Linux, Windows")
    expect(text).toContain("IDR 0")
    expect(text).toContain("https://github.com/sgnd/cops")
    expect(text).toContain("https://cops.efolusi.com/en/docs.md")
    expect(text).toContain("Made and published by Sugeng Agung Suganda.")
  })

  it("carries the released version, so it cannot drift from the build", () => {
    expect(text).toContain(`Version: ${COPS_VERSION}`)
  })

  it("llms-full.txt adds the gate rules and the visible questions", () => {
    const full = buildLlmsFull()
    expect(full).toContain(`Version: ${COPS_VERSION}`)
    expect(full).toContain("secret-found")
    expect(full).toContain("Made and published by Sugeng Agung Suganda.")
  })

  it("is served as plain text at its address", async () => {
    for (const get of [llms, llmsFull]) {
      const res = get()
      expect(res.status).toBe(200)
      expect(res.headers.get("content-type")).toContain("text/plain")
      expect(await res.text()).toContain(COPS_VERSION)
    }
  })
})
