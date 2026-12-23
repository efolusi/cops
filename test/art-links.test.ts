import { describe, expect, it } from "vitest"
import { SCENE_NAMES, sceneData, type SceneData, type SceneLink, type ScenePart } from "../lib/site/art"
import { LANGS } from "../lib/site/i18n"

// What this proves, for every link between two parts of the isometric pictures (test/art.test.ts holds the angles):
//   1. it lies on the ground and runs from the centre of one part's footprint to the centre of the other's, with one
//      bend at most;
//   2. it is painted before every part (the floor aside), and every part it runs under hides it: a dashed part that
//      is not built yet has its footprint filled with the ground colour ("patched");
//   3. it crosses no third part, neither under it on the ground nor behind it on screen, and where it shows it
//      crosses no label and no word;
//   4. at least four dashes of it show between the two parts (dash 5, gap 6: 38 px on screen);
// and every leader of a "Coming soon" chip rises upright from the middle of its part's top.
// The tests pass a picture that the eye may still find wrong: look at every picture at 2x, in both themes, and ask
// whether each line looks as if it joins the two things.
// It reads the scene data lib/site/art.ts records while it draws (sceneData: parts with their footprints and paint
// order, links and leaders as 3-D points, words as screen quads, the projection's origin and the ground's height).
// A sibling site wires it by making its drawing code record the same lists and exporting sceneData(name, lang).

const TOL = 1 // scene units, about one pixel at 1x
const VISIBLE = 4 * 5 + 3 * 6
const C = Math.cos(Math.PI / 6)
type P3 = [number, number, number]
type P2 = [number, number]

const project = (o: P2, [x, y, z]: P3): P2 => [o[0] + (x - y) * C, o[1] + (x + y) * 0.5 - z]
const onFoot = ([x, y]: P3, p: ScenePart, pad = 0) => x > p.x + pad && x < p.x + p.w - pad && y > p.y + pad && y < p.y + p.d - pad
const centreOf = (p: ScenePart): [number, number] => [p.x + p.w / 2, p.y + p.d / 2]
const cross = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

function hull(pts: P2[]): P2[] {
  const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const half = (list: P2[]) => {
    const h: P2[] = []
    for (const q of list) {
      while (h.length >= 2 && cross(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop()
      h.push(q)
    }
    return h.slice(0, -1)
  }
  return [...half(s), ...half([...s].reverse())]
}
/** Inside a convex outline (clockwise or not) by more than `pad`. */
function insideConvex(q: P2, poly: P2[], pad = 0): boolean {
  const h = hull(poly)
  let sign = 0
  for (let i = 0; i < h.length; i++) {
    const a = h[i], b = h[(i + 1) % h.length]
    const d = cross(a, b, q) / Math.hypot(b[0] - a[0], b[1] - a[1])
    if (Math.abs(d) <= pad) return false
    const s = Math.sign(d)
    if (sign && s !== sign) return false
    sign = s
  }
  return true
}
function screenOutline(p: ScenePart, o: P2): P2[] {
  const c: P2[] = []
  for (const dx of [0, p.w]) for (const dy of [0, p.d]) for (const dz of [0, p.h]) c.push(project(o, [p.x + dx, p.y + dy, p.z + dz]))
  return c
}

/** Every problem of one link or leader, each starting with the rule it breaks. */
export function linkProblems(link: SceneLink, data: SceneData): string[] {
  const { parts, labels, origin, ground } = data
  const out: string[] = []
  const solids = parts.slice(1) // the floor is the first part drawn
  const onGround = solids.filter((p) => p.z === ground)

  if (link.leader) {
    const [x, y, z] = link.pts[0]
    const ok = solids.some((p) => Math.abs(x - centreOf(p)[0]) <= TOL && Math.abs(y - centreOf(p)[1]) <= TOL && Math.abs(z - (p.z + p.h)) <= TOL)
    if (!ok || link.pts.length !== 1) out.push(`5 leader: a chip's leader rises upright from the middle of its part's top, not from ${link.pts[0]}`)
    return out
  }

  // 1. on the ground, centre to centre, one bend at most
  if (link.pts.some((q) => q[2] !== ground)) out.push(`1 ground: a point is off the ground (z ${ground})`)
  if (link.pts.length > 3) out.push(`1 bends: ${link.pts.length - 2} bends`)
  const at = (q: P3) => onGround.filter((p) => Math.abs(q[0] - centreOf(p)[0]) <= TOL && Math.abs(q[1] - centreOf(p)[1]) <= TOL)
  const a = at(link.pts[0])[0]
  const b = at(link.pts[link.pts.length - 1])[0]
  if (!a || !b) out.push(`1 centre: an end is not the centre of a part's footprint (${!a ? link.pts[0] : link.pts[link.pts.length - 1]})`)

  // 2. painted first, hidden under every part
  const later = solids.filter((p) => p.order < link.order)
  if (later.length) out.push(`2 order: painted after ${later.length} part(s); a link is painted before every part`)

  // walk the link
  const steps: { q: P3; s: P2 }[] = []
  for (let i = 1; i < link.pts.length; i++) {
    const [u, v] = [link.pts[i - 1], link.pts[i]]
    const len = Math.hypot(v[0] - u[0], v[1] - u[1], v[2] - u[2])
    for (let t = 0; t <= len; t += 0.5) {
      const q = [0, 1, 2].map((k) => u[k] + ((v[k] - u[k]) * t) / len) as P3
      steps.push({ q, s: project(origin, q) })
    }
  }
  const outlines = solids.map((p) => ({ p, o: screenOutline(p, origin) }))
  // a part belongs to an end when its footprint touches that end's footprint (a screen on its laptop, a cylinder on
  // its host); every other part is a third part
  const near = (p: ScenePart, q?: ScenePart) => !!q && p.x < q.x + q.w + 5 && p.x + p.w > q.x - 5 && p.y < q.y + q.d + 5 && p.y + p.d > q.y - 5
  // a part the link goes through by meaning (a gate) is not in its way
  const third = outlines.filter(({ p }) => !near(p, a) && !near(p, b) && !p.passable)
  let shown = 0
  let prev: P2 | null = null
  const reported = new Set<string>()
  for (const { q, s } of steps) {
    for (const p of onGround) if (onFoot(q, p) && p.seeThrough && !p.patched && !reported.has("2see")) {
      out.push(`2 hidden: it runs under the see-through part at ${p.x},${p.y}, whose footprint is not filled`)
      reported.add("2see")
    }
    // 3. no third part on its way
    const inA = a && onFoot(q, a), inB = b && onFoot(q, b)
    if (!inA && !inB) for (const p of onGround) if (p !== a && p !== b && onFoot(q, p, TOL) && !reported.has("3part")) {
      out.push(`3 part: it runs under a third part at ${p.x},${p.y}`)
      reported.add("3part")
    }
    if (!inA && !inB) for (const { p, o } of third) if (insideConvex(s, o, TOL) && !reported.has("3behind")) {
      out.push(`3 behind: on screen it passes behind or across a third part at ${p.x},${p.y},${p.z}`)
      reported.add("3behind")
    }
    const visible = !outlines.some(({ o }) => insideConvex(s, o))
    if (visible) {
      for (const l of labels) if (insideConvex(s, l.quad, -2) && !reported.has("3" + l.text)) {
        out.push(`3 word: it crosses "${l.text}"`)
        reported.add("3" + l.text)
      }
      if (prev) shown += Math.hypot(s[0] - prev[0], s[1] - prev[1])
      prev = s
    } else prev = null
  }
  // 4. a stretch to see
  if (shown < VISIBLE) out.push(`4 visible: ${shown.toFixed(0)} px of it show; at least ${VISIBLE} (four dashes)`)
  return out
}

describe("each rule of the links", () => {
  // A small scene of its own: a floor, two parts and the link between them; each case breaks one rule.
  const base = (): SceneData => ({
    origin: [200, 20],
    ground: 10,
    labels: [],
    parts: [
      { x: 0, y: 0, z: 0, w: 300, d: 300, h: 10, order: 0 },
      { x: 20, y: 20, z: 10, w: 40, d: 40, h: 30, order: 2 },
      { x: 160, y: 20, z: 10, w: 40, d: 40, h: 30, order: 3 },
    ],
    links: [{ pts: [[40, 40, 10], [180, 40, 10]], order: 1 }],
  })
  const problems = (d: SceneData) => linkProblems(d.links[0], d).join(" | ")

  it("pass the link they were made from", () => expect(problems(base())).toBe(""))
  it("1: an end off the centre", () => {
    const d = base()
    d.links[0].pts[1] = [170, 40, 10]
    expect(problems(d)).toMatch(/^1 centre|\| 1 centre/)
  })
  it("1: a link off the ground", () => {
    const d = base()
    d.links[0].pts = [[40, 40, 30], [180, 40, 30]]
    expect(problems(d)).toMatch(/1 ground/)
  })
  it("2: a link painted after a part", () => {
    const d = base()
    d.links[0].order = 5
    expect(problems(d)).toMatch(/2 order/)
  })
  it("2: a see-through part that does not hide it", () => {
    const d = base()
    d.parts[2] = { ...d.parts[2], seeThrough: true }
    expect(problems(d)).toMatch(/2 hidden/)
  })
  it("3: a third part on its way", () => {
    const d = base()
    d.parts.push({ x: 100, y: 30, z: 10, w: 20, d: 20, h: 10, order: 4 })
    expect(problems(d)).toMatch(/3 part/)
  })
  it("3: a tall third part standing in front of it", () => {
    const d = base()
    d.parts.push({ x: 100, y: 60, z: 10, w: 20, d: 20, h: 80, order: 4 })
    expect(problems(d)).toMatch(/3 behind/)
  })
  it("3: a word on its way", () => {
    const d = base()
    d.labels.push({ text: "word", quad: [project(d.origin, [100, 30, 10]), project(d.origin, [130, 30, 10]), project(d.origin, [130, 50, 10]), project(d.origin, [100, 50, 10])] })
    expect(problems(d)).toMatch(/3 word/)
  })
  it("4: parts so close that too little of it shows", () => {
    const d = base()
    d.parts[2] = { ...d.parts[2], x: 64 }
    d.links[0].pts[1] = [84, 40, 10]
    expect(problems(d)).toMatch(/4 visible/)
  })
  it("5: a leader that does not rise from the middle of its part's top", () => {
    const d = base()
    expect(linkProblems({ pts: [[25, 40, 40]], order: 9, leader: true }, d).join("")).toMatch(/5 leader/)
    expect(linkProblems({ pts: [[40, 40, 40]], order: 9, leader: true }, d)).toEqual([])
  })
})

describe("the links of the pictures", () => {
  for (const lang of LANGS)
    for (const name of SCENE_NAMES)
      it(`join their two parts in the ${name} picture (${lang})`, () => {
        const data = sceneData(name, lang)
        for (const link of data.links) expect(linkProblems(link, data), `${name}: ${link.leader ? "leader" : "link"} ${link.pts.join(" → ")}`).toEqual([])
      })
})
