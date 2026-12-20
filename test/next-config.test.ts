import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { afterEach, describe, expect, it, vi } from "vitest"

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

async function loadConfig() {
  vi.resetModules()
  return (await import("../next.config.mjs")).default as unknown as {
    experimental?: { globalNotFound?: boolean; optimizePackageImports?: string[] }
    env?: Record<string, string>
    headers: () => Promise<{ source: string; headers: { key: string; value: string }[] }[]>
    poweredByHeader?: boolean
  }
}

describe("the global 404", () => {
  // Without `experimental.globalNotFound` the build warns and the 404 becomes Next's bare page (no
  // <html lang>, no branding), still with status 404. The unit tests do not build, so this is the
  // only thing that would notice a later Next release renaming or dropping the flag.
  it("is on, and its file is there", async () => {
    expect((await loadConfig()).experimental?.globalNotFound).toBe(true)
    expect(existsSync("app/global-not-found.tsx")).toBe(true)
    expect(readFileSync("app/global-not-found.tsx", "utf8")).toContain("export default function GlobalNotFound")
  })

  it("is on a Next release that has it: the version is pinned exactly, so a change is a decision", () => {
    expect(JSON.parse(readFileSync("package.json", "utf8")).dependencies.next).toMatch(/^\d+\.\d+\.\d+$/)
  })
})

describe("Meridian in the build", () => {
  it("is in optimizePackageImports, as Meridian asks of a Next.js site", async () => {
    expect((await loadConfig()).experimental?.optimizePackageImports).toEqual(["@efolusi/meridian"])
  })

  it("is pinned to an exact version, so a new design system is a decision", () => {
    expect(JSON.parse(readFileSync("package.json", "utf8")).dependencies["@efolusi/meridian"]).toMatch(/^\d+\.\d+\.\d+$/)
  })
})

describe("the release marker of /healthz", () => {
  const sha = "0123456789abcdef0123456789abcdef01234567"

  it("is the commit GitHub Actions builds, so the deploy workflow needs no change", async () => {
    vi.stubEnv("GITHUB_SHA", sha)
    expect((await loadConfig()).env?.RELEASE_SHA).toBe(sha)
  })

  it("is dev for a build outside CI, and for anything that is not a full commit", async () => {
    vi.stubEnv("GITHUB_SHA", "")
    expect((await loadConfig()).env?.RELEASE_SHA).toBe("dev")
    vi.stubEnv("GITHUB_SHA", "main")
    expect((await loadConfig()).env?.RELEASE_SHA).toBe("dev")
    vi.stubEnv("GITHUB_SHA", sha.slice(0, 7))
    expect((await loadConfig()).env?.RELEASE_SHA).toBe("dev")
  })
})

describe("the response headers", () => {
  async function headers(production = true) {
    vi.stubEnv("NODE_ENV", production ? "production" : "test")
    const config = await loadConfig()
    const rules = await config.headers()
    expect(rules).toHaveLength(1)
    expect(rules[0].source).toBe("/:path*")
    return Object.fromEntries(rules[0].headers.map((h) => [h.key, h.value]))
  }

  it("lets the page load only from itself, apart from Cloudflare's own analytics", async () => {
    const csp = (await headers())["Content-Security-Policy"]
    const directives = Object.fromEntries(csp.split("; ").map((d) => [d.split(" ")[0], d.split(" ").slice(1)]))
    expect(directives["default-src"]).toEqual(["'self'"])
    expect(directives["script-src"]).toEqual(["'self'", "'unsafe-inline'", "https://static.cloudflareinsights.com"])
    expect(directives["connect-src"]).toEqual(["'self'", "https://cloudflareinsights.com"])
    // No inline event handler, and styles from the page's own files only.
    expect(directives["script-src-attr"]).toEqual(["'none'"])
    expect(directives["style-src"]).toEqual(["'self'"])
    expect(directives["frame-ancestors"]).toEqual(["'none'"])
    expect(directives["object-src"]).toEqual(["'none'"])
    expect(directives["form-action"]).toEqual(["'self'"])
    // No scheme-wide source: the site is static and calls nothing else.
    expect(csp).not.toMatch(/(^|\s)(https:|wss:|http:|\*)(\s|;|$)/)
  })

  it("is kept by the code: no source of the page writes a style attribute or a style element", () => {
    const files: string[] = []
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name)
        if (statSync(path).isDirectory()) walk(path)
        else if (/\.(tsx|ts)$/.test(name)) files.push(path)
      }
    }
    for (const dir of ["app", "components", "lib"]) walk(dir)
    // The social card is an image made on the server (next/og), not a page: its styles are not HTML.
    const pages = files.filter((file) => !/og-card\.tsx$|\/og\//.test(file))
    expect(pages.length).toBeGreaterThan(15)
    for (const file of pages) expect(readFileSync(file, "utf8"), file).not.toMatch(/<style[ >]|style=\{\{|\bstyle=\{/)
  })

  it("denies framing, sniffing and device features, and sends HSTS in production only", async () => {
    const h = await headers()
    expect(h["X-Frame-Options"]).toBe("DENY")
    expect(h["X-Content-Type-Options"]).toBe("nosniff")
    expect(h["Referrer-Policy"]).toBe("strict-origin-when-cross-origin")
    expect(h["Permissions-Policy"]).toBe("camera=(), microphone=(), geolocation=(), payment=(), usb=()")
    expect(h["Strict-Transport-Security"]).toMatch(/^max-age=31536000; includeSubDomains; preload$/)
    expect((await headers(false))["Strict-Transport-Security"]).toBeUndefined()
  })

  it("does not say which framework it is", async () => {
    expect((await loadConfig()).poweredByHeader).toBe(false)
  })
})
