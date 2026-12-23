/**
 * /llms.txt and /llms-full.txt, built from the same source the pages render (the version, the licence, the
 * systems, the price, the links), so they cannot drift from the site. The llms.txt convention: a title, a short
 * line, then sections of links (https://llmstxt.org). test/llms.test.ts checks the version line matches the build.
 *
 * The command line is made and published by the Person who holds it (the holder rule, search-json-ld-note.md).
 */
import { SITE_HOST, REPO_URL, LICENSE_URL, SECURITY_URL, RELEASES_URL } from "@/lib/addresses"
import { COPS_VERSION, pathOf } from "@/lib/site/i18n"
import { INDEX } from "@/lib/site/copy/index"
import { DOCS } from "@/lib/site/copy/docs"

const SITE = `https://${SITE_HOST}`
const MADE_BY = "Made and published by Sugeng Agung Suganda."
export const LLMS_VERSION_LINE = `- Version: ${COPS_VERSION}`

const link = (title: string, page: Parameters<typeof pathOf>[1], note: string) => `- [${title}](${SITE}${pathOf("en", page)}): ${note}`

export function buildLlms(): string {
  const t = INDEX.en
  return [
    "# cops",
    "",
    `> ${t.meta.card}.`,
    "",
    "cops is a free, open-source command line that checks what you build and run for leaked keys, vulnerable packages, risky CI jobs, Dockerfile mistakes and services anyone can reach. It gives one list of findings and one pass or fail, on your own machine, with no account and no upload — for you and your AI agent.",
    "",
    "## Facts",
    "- Licence: AGPL-3.0 (a commercial licence is available)",
    "- Systems: macOS, Linux, Windows",
    LLMS_VERSION_LINE,
    "- Price: free (IDR 0)",
    "",
    "## Pages",
    link("Product", "index", "what cops does and a real check"),
    link("Docs", "docs", "install, run and the agent contract"),
    link("Compare", "compare", "how cops differs from other tools"),
    link("Security", "security", "what cops touches and what it will not do"),
    link("Pricing", "pricing", "the free command line and the paid parts"),
    link("Download", "download", "one file per system, checked by SHA-256"),
    "",
    "## Source",
    `- [GitHub](${REPO_URL}): the source of the command line`,
    `- [Releases](${RELEASES_URL}): every release and its files`,
    `- [Security policy](${SECURITY_URL}): how to report a flaw`,
    `- [Licence](${LICENSE_URL}): AGPL-3.0`,
    "",
    MADE_BY,
    "",
  ].join("\n")
}

export function buildLlmsFull(): string {
  const t = INDEX.en
  const faq = t.faq.items.map(([q, a]) => `### ${q}\n${a.replace(/`/g, "")}`).join("\n\n")
  const gate = t.gate.rules.map(([rule, means]) => `- ${rule}: ${means}`).join("\n")
  return [
    buildLlms().trimEnd(),
    "",
    "## Docs",
    `${DOCS.en.hero.title}: ${DOCS.en.hero.lead}`,
    "",
    "## Gate: what fails a check",
    gate,
    "",
    "## Questions",
    faq,
    "",
    MADE_BY,
    "",
  ].join("\n")
}
