import { describe, expect, it } from "vitest"
import { SCENE_NAMES, scene } from "../lib/site/art"
import { LANGS } from "../lib/site/i18n"

// Seen: dashed links in a picture that rose at 15 degrees or ran almost level, off the projection. In the
// isometric pictures a line runs along a ground axis (30 degrees either way on screen) or straight up; every
// link, leader, mast and dashed outline of every scene is read here, segment by segment.

/** The segments of every path drawn as a line: no fill, the default fill (a mast), or a dash (a link, an outline). */
function segments(svg: string): { from: [number, number]; to: [number, number]; path: string }[] {
  const out: { from: [number, number]; to: [number, number]; path: string }[] = []
  for (const [tag] of svg.matchAll(/<path\b[^>]*>/g)) {
    const fill = /\bfill="([^"]*)"/.exec(tag)?.[1]
    if (fill !== undefined && fill !== "none" && !/stroke-dasharray/.test(tag)) continue
    const d = /\bd="([^"]*)"/.exec(tag)?.[1] ?? ""
    if (/[^MLZ\d\s.,-]/.test(d)) continue // a curve (a cylinder, the mark) is not a line
    const pts: [number, number][] = []
    for (const [, cmd, nums] of d.matchAll(/([MLZ])([^MLZ]*)/g)) {
      if (cmd === "Z") {
        if (pts.length) pts.push(pts[0])
        continue
      }
      const n = nums.trim().split(/[\s,]+/).map(Number)
      pts.push([n[0], n[1]])
    }
    for (let i = 1; i < pts.length; i++) out.push({ from: pts[i - 1], to: pts[i], path: tag.slice(0, 90) })
  }
  return out
}

describe("the lines of the pictures", () => {
  it("are found: the reader sees the links, masts and outlines", () => {
    expect(SCENE_NAMES.reduce((n, name) => n + segments(scene(name, "en")).length, 0)).toBeGreaterThan(40)
  })
  for (const lang of LANGS)
    for (const name of SCENE_NAMES)
      it(`run along the projection's axes in the ${name} picture (${lang})`, () => {
        const segs = segments(scene(name, lang)).filter(({ from, to }) => Math.hypot(to[0] - from[0], to[1] - from[1]) >= 2)
        for (const { from, to, path } of segs) {
          const deg = (Math.atan2(Math.abs(to[1] - from[1]), Math.abs(to[0] - from[0])) * 180) / Math.PI
          // 30 degrees: an x or y line; 90: a vertical edge. Coordinates are kept to 0.1, so 1.5 degrees of slack.
          const onAxis = Math.abs(deg - 30) < 1.5 || Math.abs(deg - 90) < 1.5
          expect(onAxis, `${name}: ${from} to ${to} runs at ${deg.toFixed(1)} degrees (${path})`).toBe(true)
        }
      })
})
