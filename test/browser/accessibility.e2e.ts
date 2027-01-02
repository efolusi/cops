import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { LANGS, PAGES, pathOf, type Page } from "../../lib/site/i18n"
import { Chrome, type View } from "./chrome"

// axe-core on every page under /en and /id, light and dark, at 390 and 1280 px. A finding of impact serious or
// critical under WCAG 2.0, 2.1 and 2.2 A and AA fails; a moderate or minor one is printed. axe-core comes with
// @axe-core/playwright, the package every Efolusi site uses for this check; this site drives Chrome over the DevTools
// protocol (chrome.ts), so the test loads axe-core's own script into the tab and runs it there.
// Automatic rules find only part of the problems: a walk by keyboard and with a screen reader still counts.

const SITE = process.env.SITE_URL
if (!SITE) throw new Error("SITE_URL is not set: start the built site (next start) and point SITE_URL at it")

const ALL: Page[] = [...PAGES, "states"]
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]
const FAILING = ["serious", "critical"]
const VIEWS: View[] = [390, 1280].flatMap((width) => (["light", "dark"] as const).map((theme) => ({ width, theme })))

const require = createRequire(import.meta.url)
const AXE = readFileSync(join(dirname(createRequire(require.resolve("@axe-core/playwright")).resolve("axe-core")), "axe.min.js"), "utf8")

type Found = { passes: number; violations: { id: string; impact: string; help: string; nodes: string[] }[] }

let chrome: Chrome
beforeAll(async () => {
  chrome = await Chrome.start()
})
afterAll(async () => {
  await chrome?.stop()
})

describe("the automatic accessibility check", () => {
  for (const lang of LANGS)
    for (const page of ALL) {
      const path = pathOf(lang, page)
      it(`${path} has no serious or critical finding`, async () => {
        const failed: string[] = []
        for (const view of VIEWS) {
          const tab = await chrome.open(SITE + path, view)
          try {
            await tab.ev(`${AXE};1`)
            const found = await tab.ev<Found>(`axe.run(document, { runOnly: { type: "tag", values: ${JSON.stringify(TAGS)} } }).then((r) => ({
              passes: r.passes.length,
              violations: r.violations.map((v) => ({ id: v.id, impact: v.impact ?? "", help: v.help, nodes: v.nodes.slice(0, 5).map((n) => n.target.join(" ") + " " + (n.any[0]?.message ?? "")) })),
            }))`)
            expect(found.passes, `${path}: axe-core checked nothing`).toBeGreaterThan(10)
            for (const v of found.violations) {
              const line = `${path} ${view.width}px ${view.theme}: [${v.impact}] ${v.id}: ${v.help} (${v.nodes.join("; ")})`
              if (FAILING.includes(v.impact)) failed.push(line)
              else console.log(line)
            }
          } finally {
            await tab.close()
          }
        }
        expect(failed, "serious or critical accessibility findings").toEqual([])
      })
    }
})
