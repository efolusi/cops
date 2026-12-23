import { buildLlmsFull } from "@/lib/seo/llms"

// /llms-full.txt: the fuller text for AI answer engines (the facts, the gate rules and the visible questions),
// built from the site's own source. Static: baked at build time and served as a file.
export const dynamic = "force-static"

export function GET() {
  return new Response(buildLlmsFull(), { headers: { "content-type": "text/plain; charset=utf-8" } })
}
