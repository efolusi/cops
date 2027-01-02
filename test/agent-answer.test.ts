import { describe, expect, it } from "vitest"
import { answerForAgents } from "../lib/agent-answer"

// Which answer the Worker gives an AI agent; test/worker/agents.e2e.ts asks the built one.
const html = (status = 200, headers: Record<string, string> = {}) => new Response("<html></html>", { status, headers: { "content-type": "text/html; charset=utf-8", ...headers } })
const agent = { headers: { accept: "text/markdown" } }

async function ask(path: string, init: RequestInit = {}, page = html(), copy = new Response("# Pricing", { headers: { "content-type": "text/markdown" } })) {
  const read: string[] = []
  const response = await answerForAgents(
    new Request(`https://cops.efolusi.com${path}`, init),
    async (file) => {
      read.push(`${file.method} ${new URL(file.url).pathname}`)
      return copy
    },
    async () => page,
  )
  return { read, response }
}

describe("a page asked for as Markdown", () => {
  it("answers its copy, apart from the HTML in a cache", async () => {
    const { read, response } = await ask("/en/pricing", agent)
    expect(read).toEqual(["GET /en/pricing.md"])
    expect(response.headers.get("content-type")).toBe("text/markdown; charset=utf-8")
    expect(response.headers.get("vary")).toBe("Accept")
    expect(await response.text()).toBe("# Pricing")
    expect((await ask("/id", { ...agent, method: "HEAD" })).read).toEqual(["HEAD /id.md"])
  })

  it("answers the HTML when the copy is missing", async () => {
    const { response } = await ask("/en/pricing", agent, html(), new Response("none", { status: 404 }))
    expect(response.status).toBe(200)
    expect(response.headers.get("content-type")).toContain("text/html")
  })
})

describe("a page asked for by a browser", () => {
  it("is HTML with the Link header, and keeps its other headers", async () => {
    const { read, response } = await ask("/id/pricing", { headers: { accept: "text/html,application/xhtml+xml,*/*;q=0.8" } }, html(200, { vary: "rsc", "cache-control": "x" }))
    expect(read).toEqual([])
    expect(response.headers.get("vary")).toBe("rsc, Accept")
    expect(response.headers.get("cache-control")).toBe("x")
    expect(response.headers.get("link")).toBe(
      '</llms.txt>; rel="describedby"; type="text/plain", </id/pricing.md>; rel="alternate"; type="text/markdown", </.well-known/agent-skills/index.json>; rel="describedby"; type="application/json"',
    )
  })
})

describe("every other address and method", () => {
  it("passes untouched: no copy is read and no header is added", async () => {
    for (const [path, init] of [
      ["/en/nothing", agent],
      ["/en/states", agent],
      ["/id/missing", agent],
      ["/healthz", agent],
      ["/llms.txt", agent],
      ["/en/pricing", { ...agent, method: "POST" }],
    ] as [string, RequestInit][]) {
      const page = html(404)
      const { read, response } = await ask(path, init, page)
      expect(response, path).toBe(page)
      expect(read, path).toEqual([])
    }
  })
})
