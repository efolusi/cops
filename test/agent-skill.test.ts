import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { GET } from "../app/.well-known/agent-skills/index.json/route"
import { COPS_VERSION } from "../lib/site/version"

const skill = readFileSync("public/.well-known/agent-skills/cops/SKILL.md")

describe("the agent skill the site serves", () => {
  it("is named in the index with its own description and the digest of its bytes", async () => {
    const r = await GET()
    expect(r.headers.get("content-type")).toBe("application/json")
    expect(await r.json()).toEqual({
      $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
      skills: [
        {
          name: "cops",
          type: "skill-md",
          description: /^description: (.+)$/m.exec(skill.toString("utf8"))![1],
          url: "/.well-known/agent-skills/cops/SKILL.md",
          digest: `sha256:${createHash("sha256").update(skill).digest("hex")}`,
        },
      ],
    })
  })
})

const inCI = process.env.CI ? describe : describe.skip

inCI(`the skill of cops ${COPS_VERSION}`, () => {
  it("is the file the site serves, so a new COPS_VERSION brings its skill along", async () => {
    const r = await fetch(`https://raw.githubusercontent.com/sgnd/cops/${COPS_VERSION}/skills/cops/SKILL.md`)
    expect(r.status).toBe(200)
    expect(skill.toString("utf8")).toBe(await r.text())
  }, 60_000)
})
