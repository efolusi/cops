import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ALL_PAGES } from "./pages"

// Every link of the pages goes to a host that exists. A host is on this list only after it was asked for and
// answered (200): on 2026-12-19, and the last three on 2026-12-22. A new host is a decision: add it here with the check.
const HOSTS = new Set([
  "cops.efolusi.com", // this site
  "efolusi.com", // the company
  "github.com", // the source, the releases, the license, the security policy
  "osv.dev", // the advisory data
  "www.cisa.gov", // the list of vulnerabilities known to be exploited
  "www.first.org", // the exploit scores
  "static.cloudflareinsights.com", // Cloudflare Web Analytics beacon, allowed by the CSP
  "cloudflareinsights.com", // where the beacon posts, allowed by the CSP
  "komando.efolusi.com", // a sibling product, in the footer
  "zoyya.efolusi.com", // a sibling product, in the footer
  "raw.githubusercontent.com", // the install script of the README
])
// Hosts the product no longer has, or never had, that lead a visitor nowhere: an app host and a
// sign-in host (cops has no app and no account), and an old domain.
const NO_HOSTS = /app\.cops\.|my\.efolusi\.com|sso\.efolusi\.com|cops\.xyz|efolusi\.dev/

const ROOTS = ["app", "components", "lib", "next.config.mjs", "wrangler.jsonc"]

function files(path: string): string[] {
  if (statSync(path).isFile()) return [path]
  return readdirSync(path).flatMap((name) => files(join(path, name)))
}
const scanned = () => ROOTS.flatMap(files).filter((file) => /\.(tsx?|mjs|jsonc|svg|css)$/.test(file))

/** Hosts named by an absolute address in a text. A bare "x.y" in prose is not one. */
function hostsIn(text: string): string[] {
  return [...text.matchAll(/https?:\/\/([a-z0-9.-]+[a-z0-9])/gi)].map((m) => m[1].toLowerCase())
}

describe("addresses", () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it("sends every link of every page to a host that answers", () => {
    for (const [page, lang, html] of ALL_PAGES) {
      for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
        for (const host of hostsIn(href)) expect(HOSTS.has(host), `${page}/${lang}: ${href}`).toBe(true)
      }
    }
  })

  it("sends every address the source names to a host on the list", () => {
    const unknown = scanned().flatMap((file) =>
      hostsIn(readFileSync(file, "utf8"))
        // The xmlns of an SVG, the schema of a config file, the JSON-LD @context and the llms.txt convention
        // name a standard, not a link.
        .filter((host) => !["www.w3.org", "json.schemastore.org", "schema.org", "llmstxt.org"].includes(host))
        .filter((host) => !HOSTS.has(host))
        .map((host) => `${file}: ${host}`),
    )
    expect(unknown).toEqual([])
  })

  it("names no host the product does not have", () => {
    const hits = scanned().filter((file) => NO_HOSTS.test(readFileSync(file, "utf8")))
    expect(hits).toEqual([])
    expect(NO_HOSTS.test("my.efolusi.com")).toBe(true)
  })

  it("keeps every address in one file: the other files read from lib/addresses.ts", () => {
    const spelled = scanned()
      .filter((file) => !file.startsWith("lib/addresses.ts") && file !== "next.config.mjs" && file !== "wrangler.jsonc" && !file.endsWith(".svg"))
      .filter((file) => /https?:\/\/(github\.com|[a-z.]*efolusi\.com|osv\.dev|raw\.githubusercontent\.com)/.test(readFileSync(file, "utf8")))
    expect(spelled).toEqual([])
  })

  it("links each page to its twin in the other language", () => {
    for (const [, lang, html] of ALL_PAGES) {
      expect(html).toContain(`hrefLang="${lang === "en" ? "id" : "en"}"`.toLowerCase().replace("hreflang", "hrefLang"))
    }
  })

  it("keeps the site address on cops.efolusi.com when no override is set", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "")
    vi.resetModules()
    const { siteOrigin, isProductionHost } = await import("../lib/seo/hosts")
    expect(siteOrigin()).toBe("https://cops.efolusi.com")
    expect(isProductionHost()).toBe(true)
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://localhost:3000")
    expect(siteOrigin()).toBe("http://localhost:3000")
    expect(isProductionHost()).toBe(false)
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "not a url")
    expect(siteOrigin()).toBe("https://cops.efolusi.com")
  })
})
