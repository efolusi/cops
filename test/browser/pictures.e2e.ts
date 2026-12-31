import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { LANGS, PAGES, pathOf } from "../../lib/site/i18n"
import { Chrome, type View } from "./chrome"

// A picture of every page as a reader sees it, for the person who reviews a change of the look or the words: CI
// keeps the folder with the run (ci.yml, "Keep the pictures of the pages"). Only with PICTURES_DIR set.

const SITE = process.env.SITE_URL
const DIR = process.env.PICTURES_DIR

const VIEWS: View[] = [
  { width: 390, theme: "light" },
  { width: 390, theme: "dark" },
  { width: 1024, theme: "light" },
  { width: 1440, theme: "light" },
  { width: 1440, theme: "dark" },
]

describe.skipIf(!DIR)("the pictures of the pages", () => {
  it("shows every page whole, in both languages, on a phone and a desktop", async () => {
    mkdirSync(DIR!, { recursive: true })
    const chrome = await Chrome.start()
    try {
      for (const lang of LANGS)
        for (const page of PAGES)
          for (const view of VIEWS) {
            const tab = await chrome.open(SITE + pathOf(lang, page), view)
            // a picture that loads late is asked for before the page is drawn whole
            await tab.ev(`Promise.all([...document.images].map((i) => { i.loading = "eager"; return i.decode().catch(() => 0) }))`)
            const { data } = await tab.send<{ data: string }>("Page.captureScreenshot", {
              format: "jpeg", // webp ends at 16383 px, and the home page on a phone can be longer
              quality: 80,
              captureBeyondViewport: true,
              clip: await tab.ev(`({ x: 0, y: 0, width: innerWidth, height: document.documentElement.scrollHeight, scale: 1 })`),
            })
            const picture = Buffer.from(data, "base64")
            const name = `${lang}-${page}-${view.width}-${view.theme}.jpg`
            expect(picture.length, name).toBeGreaterThan(5_000)
            writeFileSync(join(DIR!, name), picture)
            await tab.close()
          }
    } finally {
      await chrome.stop()
    }
  })
})
