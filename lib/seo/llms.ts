/**
 * /llms.txt and /llms-full.txt, built from the same source the pages render (the version, the licence, the
 * systems, the price, the links), so they cannot drift from the site. The llms.txt convention: a title, a short
 * line, then sections of links (https://llmstxt.org). test/llms.test.ts checks the version line matches the build.
 *
 * The command line is made and published by the Person who holds it (the holder rule, search-json-ld-note.md).
 */
import { markdownPath } from "@efolusi/meridian/agent"
import { SITE_HOST, REPO_URL, LICENSE_URL, SECURITY_URL, RELEASES_URL } from "@/lib/addresses"
import { LEGAL_ENTITY, MAKER } from "@/lib/legal"
import { COPS_VERSION, pathOf } from "@/lib/site/i18n"
import { INDEX } from "@/lib/site/copy/index"
import { DOCS } from "@/lib/site/copy/docs"
import { PRICING } from "@/lib/site/copy/pricing"

const SITE = `https://${SITE_HOST}`
/** The same makers the footer of every page names: the command line is a person's, the paid parts a company's. */
const MADE_BY = `Made and published by ${MAKER}. That is the command line; the company ${LEGAL_ENTITY} (Efolusi) runs this site and will offer the paid parts, coming soon.`
/** The free plan's price as the pricing page shows it, and in the currency of the structured data. */
const PRICE_LINE = `- Price: the command line is free, ${PRICING.en.plans.free.price} (IDR 0), with every check; the paid plans, ${PRICING.en.plans.pro.name} and ${PRICING.en.plans.team.name}, are coming soon`
export const LLMS_VERSION_LINE = `- Version: ${COPS_VERSION}`

/** A link to the Markdown copy of an English page (scripts/markdown.mjs). */
const link = (title: string, page: Parameters<typeof pathOf>[1], note: string) => `- [${title}](${SITE}${markdownPath(pathOf("en", page))}): ${note}`

export function buildLlms(): string {
  const t = INDEX.en
  return [
    "# Cops",
    "",
    `> ${t.meta.card}.`,
    "",
    "Cops is a free, open-source command line that checks what you build and run for leaked keys, vulnerable packages, risky CI jobs, Dockerfile mistakes and services anyone can reach. It gives one list of findings and one pass or fail, on your own machine, with no account and no upload, for you and your AI agent.",
    "",
    "## Facts",
    "- Licence: AGPL-3.0 (a commercial licence is available)",
    "- Systems: macOS, Linux, Windows",
    LLMS_VERSION_LINE,
    PRICE_LINE,
    "",
    "## Pages",
    link("Product", "index", "what Cops does and a real check"),
    link("Docs", "docs", "install, run and the agent contract"),
    link("Compare", "compare", "how Cops differs from other tools"),
    link("Security", "security", "what Cops touches and what it will not do"),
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
