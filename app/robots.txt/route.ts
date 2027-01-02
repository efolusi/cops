import { robotsTxt, signInRobotsTxt } from "@efolusi/meridian/agent"
import { PRODUCTION_HOST, isProductionHost } from "@/lib/seo/hosts"

// Written once at build time and served as a file.
export const dynamic = "force-static"

/**
 * The robots.txt of every Efolusi site (Meridian's @efolusi/meridian/agent): every crawler, and each AI crawler by its
 * name, may read the pages, with one Content-Signal. Only the production host is indexable; any other host (local,
 * previews) keeps every crawler out and names no sitemap, so it never competes with production.
 */
export function GET() {
  const text = isProductionHost() ? robotsTxt({ sitemap: `https://${PRODUCTION_HOST}/sitemap.xml`, disallow: ["/healthz"] }) : signInRobotsTxt()
  return new Response(text, { headers: { "content-type": "text/plain; charset=utf-8" } })
}
