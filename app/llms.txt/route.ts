import { buildLlms } from "@/lib/seo/llms"

// /llms.txt: a short, link-only map of the site for AI answer engines, built from the site's own source.
// Static: it is baked at build time and served as a file.
export const dynamic = "force-static"

export function GET() {
  return new Response(buildLlms(), { headers: { "content-type": "text/plain; charset=utf-8" } })
}
