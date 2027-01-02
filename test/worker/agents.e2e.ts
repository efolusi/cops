import { createHash } from "node:crypto"
import { describe, expect, it } from "vitest"
import { PUBLIC_PATHS } from "../../app/sitemap"
import { COPS_VERSION } from "../../lib/site/version"

// What an AI agent or a crawler gets from the built Worker: one test per check of the agent readiness standard.
const SITE = process.env.WORKER_URL
if (!SITE) throw new Error("WORKER_URL is not set: start the built Worker (opennextjs-cloudflare preview) and point WORKER_URL at it")

const ORIGIN = "https://cops.efolusi.com"
const SIGNAL = "Content-Signal: search=yes, ai-input=yes, ai-train=yes"
const BROWSER = "text/html,application/xhtml+xml,*/*;q=0.8"
const ask = (path: string, accept = "*/*") => fetch(SITE + path, { headers: { accept }, redirect: "manual" })
const linkOf = (path: string) =>
  `</llms.txt>; rel="describedby"; type="text/plain", <${path}.md>; rel="alternate"; type="text/markdown", </.well-known/agent-skills/index.json>; rel="describedby"; type="application/json"`
const varies = (r: Response) => (r.headers.get("vary") ?? "").split(",").map((v) => v.trim().toLowerCase())

describe("robots.txt", () => {
  it("lets every crawler in, names the AI crawlers, and gives each the Content-Signal", async () => {
    const r = await ask("/robots.txt")
    expect(r.status).toBe(200)
    expect(r.headers.get("content-type")).toMatch(/^text\/plain/)
    const groups = (await r.text()).split("\n\n").filter((g) => g.startsWith("User-agent: "))
    expect(groups.length).toBeGreaterThanOrEqual(17)
    const names = groups.map((g) => g.split("\n")[0].slice("User-agent: ".length))
    for (const name of ["*", "GPTBot", "ClaudeBot", "OAI-SearchBot", "PerplexityBot", "Google-Extended", "ChatGPT-User", "Claude-User"]) expect(names).toContain(name)
    for (const group of groups) expect(group.split("\n").slice(1)).toEqual([SIGNAL, "Allow: /", "Disallow: /healthz"])
  })

  it("names the sitemap, which lists every page at its own address", async () => {
    expect(await (await ask("/robots.txt")).text()).toContain(`\nSitemap: ${ORIGIN}/sitemap.xml\n`)
    const xml = await (await ask("/sitemap.xml")).text()
    expect([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort()).toEqual(PUBLIC_PATHS.map((path) => ORIGIN + path).sort())
  })
})

describe("a page", () => {
  it.each(PUBLIC_PATHS)("%s is HTML with the Link header for a browser, and Markdown for who asks for it", async (path) => {
    const page = await ask(path, BROWSER)
    expect(page.headers.get("content-type")).toMatch(/^text\/html/)
    expect(page.headers.get("link")).toBe(linkOf(path))
    expect(varies(page)).toContain("accept")

    const asked = await ask(path, "text/markdown")
    const text = await asked.text()
    expect(asked.status).toBe(200)
    expect(asked.headers.get("content-type")).toBe("text/markdown; charset=utf-8")
    expect(varies(asked)).toContain("accept")
    expect(asked.headers.get("set-cookie")).toBeNull()
    expect(text).toMatch(/^---\ntitle: ".+"\ndescription: ".+"\n---\n\n# \S/)

    const file = await ask(`${path}.md`)
    expect(file.status).toBe(200)
    expect(file.headers.get("content-type")).toMatch(/^text\/markdown/)
    expect(await file.text()).toBe(text)
  })

  it("names llms.txt and the home page's copy from the picker at / too", async () => {
    const r = await fetch(`${SITE}/`, { headers: { "accept-language": "id" }, redirect: "manual" })
    expect(r.headers.get("link")).toBe(linkOf("/id"))
  })

  it("that is not there answers a 404 with no Link header, also as Markdown", async () => {
    const r = await ask("/en/nothing", "text/markdown")
    expect(r.status).toBe(404)
    expect(r.headers.get("link")).toBeNull()
  })

  it("says the release it describes in its structured data", async () => {
    expect(await (await ask("/en", BROWSER)).text()).toContain(`"softwareVersion":"${COPS_VERSION.slice(1)}"`)
  })
})

describe("llms.txt and llms-full.txt", () => {
  it("start with the name and a summary, and every link into the site answers Markdown", async () => {
    const llms = await ask("/llms.txt")
    const text = await llms.text()
    expect(llms.headers.get("content-type")).toMatch(/^text\/plain/)
    expect(text).toMatch(/^# Cops\n\n> \S/)
    expect(text).toContain(`Version: ${COPS_VERSION}`)
    const links = [...text.matchAll(/\]\((https:\/\/cops\.efolusi\.com[^)]*)\)/g)].map((m) => new URL(m[1]).pathname)
    expect(links.length).toBeGreaterThanOrEqual(6)
    for (const path of links) {
      const r = await ask(path)
      expect(r.status, path).toBe(200)
      expect(r.headers.get("content-type"), path).toMatch(/^text\/markdown/)
    }
    const full = await ask("/llms-full.txt")
    expect(full.headers.get("content-type")).toMatch(/^text\/plain/)
    expect(await full.text()).toContain(text.trimEnd())
  })
})

describe("the agent skills index", () => {
  it("names the skill the command line ships, with the digest of the file served", async () => {
    const r = await ask("/.well-known/agent-skills/index.json")
    expect(r.status).toBe(200)
    expect(r.headers.get("content-type")).toMatch(/^application\/json/)
    const { skills } = (await r.json()) as { skills: { name: string; url: string; digest: string }[] }
    expect(skills.map((s) => s.name)).toEqual(["cops"])
    const file = await ask(skills[0].url)
    expect(file.status).toBe(200)
    expect(`sha256:${createHash("sha256").update(Buffer.from(await file.arrayBuffer())).digest("hex")}`).toBe(skills[0].digest)
  })
})
