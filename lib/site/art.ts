/**
 * The isometric pictures of the site: one projection, one stroke, Meridian's tokens as paint (app/globals.css
 * maps the --iso-* names to them). Each scene shows a real part of Cops; the fact behind each is in the PR text
 * and in the comment above the scene. A scene is an SVG string, built once at build time and written into the
 * page by components/site/scene.tsx; it has no style attribute (the page's CSP allows styles from its own files
 * only), so a delay of the motion is a class (d1 to d5 in app/globals.css).
 *
 * The words on a picture are the command line's own (file names, severities, `exit 9`, `staging`) or a short
 * label in the language of the page. Every scene has one sentence for a screen reader, in that language.
 */
import type { Lang } from "./i18n"
import { MARK_PATH } from "@/components/shared/brand-mark"

const C = 0.8660254
const S = 0.5

type Faces = { t: string; l: string; r: string }
type Pt = [number, number]

const T: Faces = { t: "var(--iso-top)", l: "var(--iso-left)", r: "var(--iso-right)" }
const FLOOR: Faces = { t: "var(--iso-floor)", l: "var(--iso-floor-l)", r: "var(--iso-floor-r)" }
const SCAN: Faces = { t: "var(--iso-scan-top)", l: "var(--iso-scan-l)", r: "var(--iso-scan-r)" }
const RED: Faces = { t: "var(--red-50)", l: "var(--red-300)", r: "var(--red-600)" }
const INK: Faces = { t: "var(--ink)", l: "var(--ink)", r: "var(--ink)" }
const OK: Faces = { t: "var(--ok-bg)", l: "var(--ok)", r: "var(--ok)" }
const WARN: Faces = { t: "var(--warn-50)", l: "var(--warn-600)", r: "var(--warn-600)" }
const CODE: Faces = { t: "var(--iso-code-top)", l: "var(--surface-code)", r: "var(--iso-code-r)" }
const EDGE = 'stroke="var(--iso-edge)" stroke-width="1.25" stroke-linejoin="round"'
/** A part that is not built yet: dashed, its faces see-through, so it never reads as a part that ships (S1). */
const SOON_EDGE = 'stroke="var(--text-muted)" stroke-width="1.25" stroke-linejoin="round" stroke-dasharray="4 3"'
const SOON: Faces = { t: "var(--iso-soon)", l: "var(--iso-soon)", r: "var(--iso-soon)" }
/** The cap mark, drawn on the same 64 grid markLeft/markRight assume (brand/logos/cops.svg, one source: brand-mark.tsx). */
const MARK = MARK_PATH

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
const r = (n: number) => Math.round(n * 10) / 10

type P3 = [number, number, number]
/** A solid of a scene, in the scene's 3-D units, in the order it was drawn (a cylinder: its square footprint). */
export type ScenePart = {
  x: number
  y: number
  z: number
  w: number
  d: number
  h: number
  order: number
  cyl?: true
  /** dashed and see-through (a part not built yet) */
  seeThrough?: true
  /** its footprint is filled with the ground colour first, so a link under it is hidden */
  patched?: true
  /** a part a link goes through by meaning (the posts and the beam of the gate) */
  passable?: true
}
/** A link or a leader: its 3-D points, in the order it was drawn. A leader ends on a chip, so only its first point
 *  lies on a part. */
export type SceneLink = { pts: P3[]; order: number; leader?: true }
/** What a scene drew, for test/art.test.ts: its solids, its links and the projection's origin. */
/** A word of a scene (a label, a flag, a chip), as the four corners of its box on screen. */
export type SceneLabel = { text: string; quad: Pt[] }
export type SceneData = { parts: ScenePart[]; links: SceneLink[]; labels: SceneLabel[]; origin: [number, number]; ground: number }
let lastPen: Pen | null = null

/** One drawing: its own origin and the box of what it drew, so the viewBox fits the scene. */
class Pen {
  bb = [1e9, 1e9, -1e9, -1e9]
  parts: ScenePart[] = []
  links: SceneLink[] = []
  labels: SceneLabel[] = []
  /** the height of the floor's top: the first box drawn is the floor */
  ground = 0
  /** while true, the boxes drawn are parts a link goes through by meaning (a gate) */
  passable = false
  private order = 0
  readonly ox: number
  readonly oy: number
  constructor(ox: number, oy: number) {
    this.ox = ox
    this.oy = oy
    lastPen = this
  }
  track(px: number, py: number) {
    const b = this.bb
    this.bb = [Math.min(b[0], px), Math.min(b[1], py), Math.max(b[2], px), Math.max(b[3], py)]
  }
  P(x: number, y: number, z = 0): Pt {
    const p: Pt = [r(this.ox + (x - y) * C), r(this.oy + (x + y) * S - z)]
    this.track(p[0], p[1])
    return p
  }
  d(pts: Pt[]) {
    return "M" + pts.map((p) => p.join(" ")).join("L") + "Z"
  }
  poly(pts: Pt[], fill: string, edge = EDGE) {
    return `<path d="${this.d(pts)}" fill="${fill}" ${edge}/>`
  }
  box(x: number, y: number, z: number, w: number, dd: number, h: number, c: Faces = T, edge = EDGE) {
    const P = this.P.bind(this)
    if (!this.parts.length) this.ground = z + h
    const seeThrough = edge === SOON_EDGE
    // a see-through part standing on the ground hides a link under it like a solid one: its footprint is filled with
    // the ground's colour first
    const patched = seeThrough && z === this.ground
    this.parts.push({
      x,
      y,
      z,
      w,
      d: dd,
      h,
      order: this.order++,
      ...(seeThrough ? { seeThrough: true as const } : {}),
      ...(patched ? { patched: true as const } : {}),
      ...(this.passable ? { passable: true as const } : {}),
    })
    return (
      "<g>" +
      (patched ? `<path d="${this.d([P(x, y, z), P(x + w, y, z), P(x + w, y + dd, z), P(x, y + dd, z)])}" fill="var(--iso-floor)"/>` : "") +
      this.poly([P(x, y + dd, z), P(x + w, y + dd, z), P(x + w, y + dd, z + h), P(x, y + dd, z + h)], c.l, edge) +
      this.poly([P(x + w, y, z), P(x + w, y + dd, z), P(x + w, y + dd, z + h), P(x + w, y, z + h)], c.r, edge) +
      this.poly([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + dd, z + h), P(x, y + dd, z + h)], c.t, edge) +
      "</g>"
    )
  }
  /** Text lying on the top plane, running along x. */
  /** Notes where a word lies on screen (an estimate of its box: 0.6 of the size per letter), for test/art-links. */
  word(text: string, corners: P3[]) {
    this.labels.push({ text, quad: corners.map(([a, b, c]) => this.P(a, b, c)) })
  }
  topText(x: number, y: number, z: number, s: string, size = 9, fill = "var(--text-secondary)", weight = 600, font = "var(--font-mono)") {
    const L = s.length * size * 0.6
    this.word(s, [[x, y + size * 0.25, z], [x + L, y + size * 0.25, z], [x + L, y - size * 0.8, z], [x, y - size * 0.8, z]])
    const [sx, sy] = this.P(x, y, z)
    return `<text transform="matrix(${C} ${S} ${-C} ${S} ${sx} ${sy})" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}">${esc(s)}</text>`
  }
  /** Text on the front-left face (plane y = const), running along x. */
  leftText(x: number, y: number, z: number, s: string, size = 9, fill = "var(--text-code)", weight = 500) {
    const L = s.length * size * 0.6
    this.word(s, [[x, y, z - size * 0.25], [x + L, y, z - size * 0.25], [x + L, y, z + size * 0.8], [x, y, z + size * 0.8]])
    const [sx, sy] = this.P(x, y, z)
    return `<text transform="matrix(${C} ${S} 0 1 ${sx} ${sy})" font-family="var(--font-mono)" font-size="${size}" font-weight="${weight}" fill="${fill}">${esc(s)}</text>`
  }
  /** Text on the front-right face (plane x = const), running along -y. */
  rightText(x: number, y: number, z: number, s: string, size = 9, fill = "var(--text-secondary)", weight = 600) {
    const L = s.length * size * 0.6
    this.word(s, [[x, y, z - size * 0.25], [x, y - L, z - size * 0.25], [x, y - L, z + size * 0.8], [x, y, z + size * 0.8]])
    const [sx, sy] = this.P(x, y, z)
    return `<text transform="matrix(${C} ${-S} 0 1 ${sx} ${sy})" font-family="var(--font-sans)" font-size="${size}" font-weight="${weight}" fill="${fill}">${esc(s)}</text>`
  }
  markLeft(x: number, y: number, z: number, size: number, fill = "var(--ink)") {
    const [sx, sy] = this.P(x, y, z)
    const k = size / 64
    return `<path transform="matrix(${r(C * k * 1000) / 1000} ${r(S * k * 1000) / 1000} 0 ${k} ${sx} ${sy})" d="${MARK}" fill="${fill}" fill-rule="evenodd"/>`
  }
  markRight(x: number, y: number, z: number, size: number, fill = "var(--ink)") {
    const [sx, sy] = this.P(x, y, z)
    const k = size / 64
    return `<path transform="matrix(${r(C * k * 1000) / 1000} ${r(-S * k * 1000) / 1000} 0 ${k} ${sx} ${sy})" d="${MARK}" fill="${fill}" fill-rule="evenodd"/>`
  }
  /** A file tile with its name, as Cops reads it. */
  tile(x: number, y: number, z: number, w: number, dd: number, name: string, c: Faces = T) {
    return this.box(x, y, z, w, dd, 5, c) + this.topText(x + 6, y + dd / 2 + 3, z + 5, name, 7.4)
  }
  /** A finding: a mast and a flag in the severity's colour, rising after the scan has passed (class d1 to d5: its delay). */
  flag(x: number, y: number, z: number, sev: "critical" | "high" | "medium", label: string, delay = 0, mast = 44) {
    const col = { critical: "var(--red-600)", high: "var(--warn-600)", medium: "var(--med)" }[sev]
    const [bx, by] = this.P(x, y, z)
    const [tx, ty] = this.P(x, y, z + mast)
    const w = label.length * 5.6 + 14
    this.track(tx + w * C, ty + w * S + 15)
    this.labels.push({ text: label, quad: [[tx, ty], [r(tx + w * C), r(ty + w * S)], [r(tx + w * C), r(ty + w * S + 15)], [tx, ty + 15]] })
    return (
      `<g class="flag d${delay}"><path d="M${bx} ${by}L${tx} ${ty}" stroke="var(--iso-edge)" stroke-width="1.25"/>` +
      `<circle cx="${bx}" cy="${by}" r="2.5" fill="var(--iso-edge)"/>` +
      `<g transform="matrix(${C} ${S} 0 1 ${tx} ${ty})"><rect x="0" y="0" width="${r(w)}" height="15" rx="3" fill="${col}"/>` +
      `<text x="7" y="10.5" font-family="var(--font-sans)" font-size="9" font-weight="700" fill="var(--flag-ink)">${esc(label)}</text></g></g>`
    )
  }
  /** A cylinder: data kept on the machine. */
  cyl(x: number, y: number, z: number, rad: number, h: number, c: Faces = SCAN, edge = EDGE) {
    this.parts.push({ x: x - rad, y: y - rad, z, w: 2 * rad, d: 2 * rad, h, order: this.order++, cyl: true })
    const [cx, cy] = this.P(x, y, z)
    this.P(x - rad, y + rad, z + h)
    this.P(x + rad, y - rad, z + h)
    const rx = rad * 1.2247
    const ry = rad * 0.7071
    return (
      `<g><path d="M${r(cx - rx)} ${r(cy - h)}V${cy}A${r(rx)} ${r(ry)} 0 0 0 ${r(cx + rx)} ${cy}V${r(cy - h)}Z" fill="${c.l}" ${edge}/>` +
      `<ellipse cx="${cx}" cy="${r(cy - h)}" rx="${r(rx)}" ry="${r(ry)}" fill="${c.t}" ${edge}/></g>`
    )
  }
  line(a: Pt, b: Pt, cls = "", col = "var(--iso-edge)", dash = "") {
    return `<path${cls ? ` class="${cls}"` : ""} d="M${a.join(" ")}L${b.join(" ")}" fill="none" stroke="${col}" stroke-width="1.5" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`
  }
  /** A link between two parts: a dashed line through the given 3-D points, each step along one axis of the
   *  projection (x, y or z), so every segment runs at 30 degrees on screen or straight up (test/art.test.ts). */
  link(pts: P3[], col: string, cls = "probe") {
    this.links.push({ pts, order: this.order++ })
    const sp = pts.map(([x, y, z]) => this.P(x, y, z))
    return `<path${cls ? ` class="${cls}"` : ""} d="M${sp.map((q) => q.join(" ")).join("L")}" fill="none" stroke="${col}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="5 6"/>`
  }
  /** A "Coming soon" chip held clear of its part, tied to the point `on` of the part by a short upright leader. */
  soonOn(on: P3, label: string, lift = 30) {
    this.links.push({ pts: [on], order: this.order++, leader: true })
    const at = this.P(...on)
    const chip: Pt = [at[0], r(at[1] - lift)]
    return this.line(at, [chip[0], chip[1] + 11], "", "var(--border-strong)") + this.soonChip(chip, label)
  }
  /** A flat chip that faces the viewer, for a part that is not built yet: "Coming soon" (S1). */
  soonChip(at: Pt, label: string) {
    const w = label.length * 6.6 + 20
    const x = r(at[0] - w / 2)
    const y = r(at[1] - 11)
    this.track(x, y)
    this.track(x + w, y + 22)
    this.labels.push({ text: label, quad: [[x, y], [r(x + w), y], [r(x + w), y + 22], [x, y + 22]] })
    return `<g><rect x="${x}" y="${y}" width="${r(w)}" height="22" rx="11" fill="var(--surface-card)" stroke="var(--border-strong)"/><text x="${r(at[0])}" y="${r(at[1] + 4)}" text-anchor="middle" font-family="var(--font-sans)" font-size="11.5" font-weight="700" fill="var(--text-primary)">${esc(label)}</text></g>`
  }
  /** A laptop whose screen faces the viewer, terminal lines on it. */
  laptop(x: number, y: number, z: number, lines: [string, string?, number?][], w = 110) {
    let s = this.box(x, y, z, w, 74, 6) + this.box(x + 8, y + 10, z + 6, w - 16, 40, 1, { t: "var(--iso-floor)", l: T.l, r: T.r })
    s += this.box(x, y - 4, z + 6, w, 4, 70, CODE)
    lines.forEach((l, i) => {
      s += this.leftText(x + 8, y, z + 62 - i * 11, l[0], 7.5, l[1] || "var(--text-code)", l[2] || 500)
    })
    return s
  }
  /** A server: a host, with its port slots. */
  host(x: number, y: number, z: number, w: number, dd: number, h: number, ports = 4, c: Faces = T, edge = EDGE) {
    const P = this.P.bind(this)
    let s = this.box(x, y, z, w, dd, h, c, edge)
    const step = (w - 16) / ports
    for (let i = 0; i < ports; i++)
      s += this.poly(
        [P(x + 8 + i * step, y + dd, z + h - 14), P(x + 8 + i * step + step - 5, y + dd, z + h - 14), P(x + 8 + i * step + step - 5, y + dd, z + h - 22), P(x + 8 + i * step, y + dd, z + h - 22)],
        edge === EDGE ? "var(--iso-edge)" : "none",
        edge,
      )
    for (let k = 1; k < 3; k++) s += this.line(P(x + 6, y + dd, z + h - 22 - k * 16), P(x + w - 6, y + dd, z + h - 22 - k * 16), "", "var(--iso-right)")
    return s
  }
  /** The viewBox is the drawn box of the scene plus a margin, so every scene fills its frame. */
  svg(label: string, body: string) {
    const m = 10
    const b = this.bb
    const vb = [r(b[0] - m), r(b[1] - m), r(b[2] - b[0] + 2 * m), r(b[3] - b[1] + 2 * m)]
    return `<svg viewBox="${vb.join(" ")}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg" focusable="false">${body}</svg>`
  }
}

/** The words a scene draws that are not the command line's own, and each scene's sentence for a screen reader. */
const WORDS = {
  en: {
    soon: "Coming soon",
    gitHistory: "git history",
    ports18: "18 ports",
    redisNoLogin: "redis: no login",
    staging: "staging",
    noValue: "no value kept",
    oneGate: "one gate",
    kinds: ["secrets", "history", "packages", "Dockerfile", "CI files", "ports"],
    free: "Free: the command line",
    pro: "Pro",
    team: "Team",
    hosted: "hosted",
    webApp: "web app",
    phone: "phone",
    noRule: "no rule failed",
    firstSteps: "first steps",
    label: {
      hero: "Isometric drawing: an agent runs cops blue check on a laptop; a blue scan passes over the four files of a repository and raises six findings on settings.ini, the Dockerfile and ci.yml; the findings go into the gate, which answers exit 9",
      reads: "Isometric drawing: the files Cops reads in a project folder: the package files of eight package managers (lockfiles, and pom.xml for Maven), a Dockerfile, CI files and a settings file, under the blue scan",
      blue: "Isometric drawing: the blue team reads the files and the git history of a repository on your machine and looks packages up in advisory data kept beside it",
      red: "Isometric drawing: a person types the host name at a terminal; the red team asks each of 18 ports of the host one harmless question and finds a Redis that answers without a login",
      gate: "Isometric drawing: the three rules a real check failed on, secret-found, severity-high and kind-skipped, go through one gate, which answers exit 9; a check where no rule failed goes through to exit 0",
      suite: "Isometric drawing: the Cops command line on a laptop, drawn solid because it ships, beside the web app, the hosted service and the phone app, drawn dashed and marked Coming soon",
      download: "Isometric drawing: the Cops archive with its SHA-256 checked, for macOS, Linux and Windows",
      machine: "Isometric drawing: your machine inside a closed line; the code, the advisory data in ~/.cops and the findings stay on it, and a found secret is named by its rule, never by its value",
      compare: "Isometric drawing: six separate tools, each with its own answer, beside the one Cops command that gives one answer",
      pricing: "Isometric drawing: the free command line is the base; the Pro and Team plans, drawn dashed and marked Coming soon, sit on top of it",
      docs: "Isometric drawing: the Cops README with the first two commands, cops update --data and cops blue check, beside a terminal that shows cops --help",
    },
  },
  id: {
    soon: "Segera hadir",
    gitHistory: "riwayat git",
    ports18: "18 port",
    redisNoLogin: "redis: tanpa login",
    staging: "staging",
    noValue: "nilai tidak disimpan",
    oneGate: "satu gerbang",
    kinds: ["rahasia", "riwayat", "paket", "Dockerfile", "file CI", "port"],
    free: "Gratis: command line",
    pro: "Pro",
    team: "Team",
    hosted: "layanan",
    webApp: "aplikasi web",
    phone: "ponsel",
    noRule: "tak ada aturan gagal",
    firstSteps: "langkah pertama",
    label: {
      hero: "Gambar isometrik: agen menjalankan cops blue check di laptop; pindaian biru melewati empat file sebuah repositori dan memunculkan enam temuan pada settings.ini, Dockerfile, dan ci.yml; temuan masuk ke gerbang, yang menjawab exit 9",
      reads: "Gambar isometrik: file yang dibaca Cops di folder proyek: file paket delapan pengelola paket (lockfile, dan pom.xml untuk Maven), Dockerfile, file CI, dan file pengaturan, di bawah pindaian biru",
      blue: "Gambar isometrik: tim biru membaca file dan riwayat git sebuah repositori di komputer Anda, lalu mencocokkan paket dengan data peringatan yang disimpan di sebelahnya",
      red: "Gambar isometrik: seseorang mengetik nama host di terminal; tim merah mengajukan satu pertanyaan aman ke tiap 18 port host itu dan menemukan Redis yang menjawab tanpa login",
      gate: "Gambar isometrik: tiga aturan yang gagal pada pemeriksaan nyata, secret-found, severity-high, dan kind-skipped, melewati satu gerbang yang menjawab exit 9; pemeriksaan tanpa aturan yang gagal lolos ke exit 0",
      suite: "Gambar isometrik: command line Cops di laptop, digambar padat karena sudah tersedia, di samping aplikasi web, layanan terkelola, dan aplikasi ponsel, digambar putus-putus dan ditandai Segera hadir",
      download: "Gambar isometrik: arsip Cops dengan SHA-256 yang sudah dicek, untuk macOS, Linux, dan Windows",
      machine: "Gambar isometrik: komputer Anda di dalam garis tertutup; kode, data peringatan di ~/.cops, dan temuan tetap di sana, dan rahasia yang ditemukan disebut dengan nama aturannya, tidak pernah dengan nilainya",
      compare: "Gambar isometrik: enam alat terpisah, masing-masing dengan jawabannya sendiri, di samping satu perintah Cops yang memberi satu jawaban",
      pricing: "Gambar isometrik: command line gratis menjadi dasarnya; paket Pro dan Team, digambar putus-putus dan ditandai Segera hadir, ada di atasnya",
      docs: "Gambar isometrik: README Cops dengan dua perintah pertama, cops update --data dan cops blue check, di samping terminal yang menampilkan cops --help",
    },
  },
} as const

export type SceneName = keyof (typeof WORDS)["en"]["label"]

/**
 * What the laptops of the pictures show: the command typed, the lines it prints, and what a person typed in.
 * They are the command line's own words; test/cli-contract.test.ts runs the release and compares them.
 */
export const SCREENS = {
  hero: { cmd: "cops blue check", out: ["blue team: FAILED", "critical workflow", "high     iac", "high     secret"] },
  red: { cmd: "cops red check staging.example.com", out: ["Type the host name to go on:"], typed: "staging.example.com" },
  suite: { cmd: "cops blue check", out: ["blue team: passed"] },
  machine: { cmd: "cops blue check", out: ["secret   ok, files 4"] },
  docs: { cmd: "cops --help", out: ["usage: cops <command>", "commands:", "  update", "  version"] },
} as const

type Screen = { cmd: string; out: readonly string[]; typed?: string }
/** The lines of a screen, each with its ink and weight: the command bright, then the printed lines as `inks` say. */
function screenLines(sc: Screen, inks: [string, number?][], split = 0): [string, string?, number?][] {
  const cmd = split ? ["$ " + sc.cmd.split(" ").slice(0, split).join(" "), "  " + sc.cmd.split(" ").slice(split).join(" ")] : ["$ " + sc.cmd]
  const lines: [string, string?, number?][] = cmd.map((c) => [c, "var(--code-ink-bright)", 600])
  sc.out.forEach((o, k) => lines.push([o, ...(inks[k] ?? inks[inks.length - 1])]))
  if (sc.typed) lines.push([sc.typed, "var(--code-ink-bright)", 600])
  return lines
}

const scenes: Record<SceneName, (lang: Lang) => string> = {
  // Hero, one story: the agent runs `cops blue check`; the scan passes over the four files of the real run;
  // one flag rises for each of its six findings, on the file it names (bin output: critical and medium on
  // ci.yml, high and two medium on the Dockerfile, high on settings.ini); the findings go into the gate,
  // which answers `exit 9` (README "What works today", exit codes).
  hero(lang) {
    const w = WORDS[lang]
    const p = new Pen(330, 96)
    let s = p.box(0, 0, 0, 380, 300, 14, FLOOR)
    // the links lie on the ground, from the centre of one part to the centre of the other, under every part: the
    // findings go from the tray into the gate tower; the agent's laptop runs the check on the tray
    s += p.link([[210, 171, 14], [328, 171, 14], [328, 52, 14]], "var(--red-600)")
    s += p.link([[84, 263, 14], [210, 263, 14], [210, 171, 14]], "var(--scan-600)", "")
    // the gate tower (back right)
    s += p.box(300, 24, 14, 56, 56, 128, T) + p.box(300, 24, 142, 56, 56, 8, SCAN)
    s += p.markLeft(306, 80, 128, 44)
    s += p.leftText(306, 80, 64, "exit 9", 11, "var(--red-600)", 700)
    // the repository tray with the four files of the run
    s += p.box(130, 96, 14, 160, 150, 8, T)
    s += p.tile(140, 106, 22, 66, 56, "settings.ini") + p.tile(214, 106, 22, 66, 56, "Dockerfile")
    s += p.tile(140, 172, 22, 66, 56, "ci.yml") + p.tile(214, 172, 22, 66, 56, "package.json")
    // the folder's name on the free strip of the tray in front of the files, clear of the laptop that stands on its corner
    s += p.topText(226, 239, 22, "shop/", 10, "var(--text-primary)", 700)
    // the scan: a glass sheet and the beam that sweeps it
    s += `<path d="${p.d([p.P(126, 92, 92), p.P(294, 92, 92), p.P(294, 250, 92), p.P(126, 250, 92)])}" fill="var(--iso-glass)" stroke="var(--scan-600)" stroke-width="1.25" stroke-dasharray="4 4"/>`
    s += `<g class="scan-beam">${p.box(196, 88, 90, 8, 166, 4, SCAN)}<path d="${p.d([p.P(196, 92, 90), p.P(204, 92, 90), p.P(204, 250, 22), p.P(196, 250, 22)])}" fill="var(--scan-600)" opacity=".10"/></g>`
    // six findings, each on its file; the far flag stands highest, so no flag hides another
    s += p.flag(176, 118, 27, "high", "high", 1, 44)
    s += p.flag(226, 114, 27, "medium", "medium", 3, 88) + p.flag(244, 132, 27, "medium", "medium", 2, 66) + p.flag(262, 150, 27, "high", "high", 1, 44)
    s += p.flag(150, 180, 27, "critical", "critical", 0, 66) + p.flag(168, 204, 27, "medium", "medium", 4, 44)
    // the laptop where the agent runs Cops (front left). Grouped so the page can measure its box: the floating
    // "Claude Code" card must stay clear of it at any height (the Indonesian card is taller than the English one).
    s += `<g class="hero-term">${p.laptop(24, 226, 14, screenLines(SCREENS.hero, [["var(--term-fail)", 700], ["var(--term-fail)"], ["var(--term-high)"]]), 120)}</g>`
    return p.svg(w.label.hero, s)
  },
  // What the blue team reads: the files of a project as they sit in the folder (README "What works today":
  // the lockfiles it reads, Dockerfiles, GitHub Actions and GitLab CI files, secrets in any file).
  reads(lang) {
    const p = new Pen(260, 30)
    let s = p.box(0, 0, 0, 330, 250, 12, FLOOR)
    const rows = [
      ["go.mod", "package-lock.json", "pnpm-lock.yaml"],
      ["yarn.lock", "pom.xml", "requirements.txt"],
      ["composer.lock", "Cargo.lock", "Dockerfile"],
      [".gitlab-ci.yml", "ci.yml", "settings.ini"],
    ]
    rows.forEach((row, j) =>
      row.forEach((f, i) => {
        s += p.tile(18 + i * 102, 18 + j * 56, 12, 94, 46, f, (i + j) % 4 === 1 ? SCAN : T)
      }),
    )
    s += `<g class="scan-beam">${p.box(14, 14, 64, 6, 226, 3, SCAN)}</g>`
    s += `<path d="${p.d([p.P(12, 12, 66), p.P(322, 12, 66), p.P(322, 240, 66), p.P(12, 240, 66)])}" fill="var(--iso-glass)" stroke="var(--scan-600)" stroke-width="1.25" stroke-dasharray="4 4"/>`
    return p.svg(WORDS[lang].label.reads, s)
  },
  // Blue team: the files and the git history (`--history`, README), the advisory data kept on the machine
  // (README "Advisory data": OSV, CISA, EPSS in ~/.cops/data).
  blue(lang) {
    const w = WORDS[lang]
    const p = new Pen(260, 40)
    let s = p.box(0, 0, 0, 300, 260, 12, FLOOR)
    for (let i = 4; i >= 1; i--) s += p.box(20 + i * 8, 20 - i * 8, 12 + i * 4, 120, 90, 4, T)
    // on the top of the front sheet, the one drawn last
    s += p.topText(36, 92, 20, w.gitHistory, 9, "var(--text-muted)", 600, "var(--font-sans)")
    s += p.box(150, 20, 12, 130, 210, 6, T)
    const files = ["go.mod", "package-lock.json", "Dockerfile", ".gitlab-ci.yml", "ci.yml", "settings.ini"]
    files.forEach((f, i) => {
      s += p.tile(160, 30 + i * 33, 18, 110, 26, f)
    })
    s += `<g class="scan-beam">${p.box(150, 16, 70, 132, 6, 3, SCAN)}</g>`
    s += `<path d="${p.d([p.P(146, 16, 72), p.P(284, 16, 72), p.P(284, 234, 72), p.P(146, 234, 72)])}" fill="var(--iso-glass)" stroke="var(--scan-600)" stroke-width="1.25" stroke-dasharray="4 4"/>`
    s += p.flag(250, 196, 23, "high", "secret", 0) + p.flag(250, 162, 23, "critical", "workflow", 1) + p.flag(250, 100, 23, "high", "iac", 2)
    s += p.cyl(60, 190, 12, 24, 16) + p.cyl(60, 190, 28, 24, 16)
    s += p.topText(30, 226, 12, "OSV, CISA, EPSS", 8.5, "var(--text-muted)", 600, "var(--font-sans)")
    return p.svg(w.label.blue, s)
  },
  // Red team: the question and "Type the host name to go on:" (the real prompt of `cops red check`), one
  // question to each of 18 ports, a Redis that answers without a login (critical).
  red(lang) {
    const w = WORDS[lang]
    const p = new Pen(250, 40)
    let s = p.box(0, 0, 0, 300, 260, 12, FLOOR)
    // the probe asks the host: one link on the ground from the probe's centre to the host's, under both
    s += p.link([[230, 205, 12], [230, 80, 12]], "var(--red-600)")
    // wide enough for "Type the host name to go on:" on the screen (it ran past the screen at 112)
    s += p.laptop(20, 150, 12, screenLines(SCREENS.red, [["var(--code-muted)"]], 3), 146)
    s += p.host(190, 40, 12, 80, 80, 120, 5)
    s += p.rightText(270, 113, 100, w.staging, 10, "var(--text-secondary)", 700) + p.topText(196, 80, 132, w.ports18, 10, "var(--text-secondary)", 700, "var(--font-sans)")
    // the probe stands low in front of the host, the middle of its front, far enough that the line shows between them
    s += p.box(217, 192, 12, 26, 26, 14, RED)
    s += p.flag(280, 112, 12, "critical", w.redisNoLogin, 0)
    return p.svg(w.label.red, s)
  },
  // The gate: the three rules the real check failed on (kind-skipped, secret-found, severity-high) go through
  // one gate to `exit 9`; a check where no rule failed goes through to `exit 0` (README, exit codes).
  gate(lang) {
    const w = WORDS[lang]
    const p = new Pen(250, 30)
    let s = p.box(0, 0, 0, 320, 268, 12, FLOOR)
    // each lane lies on the ground, from the centre of its rule's tile to the centre of its exit box, under both and
    // through the gate: the failed rule to exit 9, the passing check to exit 0. The gate stands low and to the right,
    // so each lane shows before it and after it
    s += p.link([[40, 61, 12], [244, 61, 12]], "var(--red-600)")
    s += p.link([[58, 142, 12], [244, 142, 12]], "var(--ok)")
    // the back post of the gate
    p.passable = true
    s += p.box(170, 30, 12, 30, 24, 40, T)
    p.passable = false
    // the lane that fails: the three rules the check failed on, one tile each, wide enough for its name
    const rules: [string, Faces, string][] = [
      ["secret-found", RED, "var(--red-600)"],
      ["severity-high", WARN, "var(--warn-600)"],
      ["kind-skipped", T, "var(--text-secondary)"],
    ]
    rules.forEach(([name, faces, ink], k) => {
      s += p.box(2, 24 + k * 27, 12, 76, 20, 12, faces) + p.topText(8, 36.5 + k * 27, 24, name, 7.6, ink)
    })
    // the exit boxes, each with its centre on its lane
    s += p.box(222, 39, 12, 44, 44, 34, INK) + p.topText(228, 64, 46, "exit 9", 9, "var(--on-ink)", 700)
    s += p.box(222, 120, 12, 44, 44, 34, OK) + p.topText(228, 145, 46, "exit 0", 9, "var(--ok)", 700)
    // the check that passes
    s += p.box(12, 120, 12, 92, 44, 8, T) + p.topText(16, 146, 20, w.noRule, 7.6, "var(--text-secondary)", 700, "var(--font-sans)")
    // the front post and the beam with the mark
    p.passable = true
    s += p.box(170, 216, 12, 30, 24, 40, T) + p.markLeft(173, 240, 46, 24)
    s += p.box(170, 30, 52, 30, 210, 16, SCAN)
    p.passable = false
    return p.svg(w.label.gate, s)
  },
  // The whole product: the command line ships (solid); the web app, the hosted service and the phone app are
  // not built yet (docs/plan.md, paid plan) and are drawn dashed with a "Coming soon" chip (S1).
  suite(lang) {
    const w = WORDS[lang]
    const p = new Pen(290, 50)
    let s = p.box(0, 0, 0, 340, 300, 12, FLOOR)
    // the links lie on the ground, from the centre of the command line's box to the centre of each part, under every
    // part (the dashed parts fill their footprint for it); each leaves the box in its own direction, with one bend
    s += p.link([[170, 150, 12], [60, 150, 12], [60, 24, 12]], "var(--text-muted)") // the web app, back left
    s += p.link([[170, 150, 12], [170, 45, 12], [265, 45, 12]], "var(--text-muted)") // the hosted service, back right
    s += p.link([[170, 150, 12], [285, 150, 12], [285, 251, 12]], "var(--text-muted)") // the phone, front right
    s += p.link([[170, 150, 12], [170, 240, 12], [60, 240, 12]], "var(--scan-600)") // the laptop, front left
    // web app (coming soon)
    s += p.box(10, 4, 12, 100, 40, 6, SOON, SOON_EDGE) + p.box(10, 0, 18, 100, 4, 64, SOON, SOON_EDGE)
    for (let i = 0; i < 4; i++) s += p.box(20 + i * 21, 0, 24, 14, 4, 8 + i * 9, SOON, SOON_EDGE)
    // hosted service (coming soon)
    s += p.host(230, 10, 12, 70, 70, 100, 3, SOON, SOON_EDGE) + p.leftText(236, 80, 44, w.hosted, 9, "var(--text-muted)", 700)
    s += p.cyl(265, 45, 112, 24, 12, SOON, SOON_EDGE)
    // the command line, in the middle and on the laptop (ships); low, so the links show behind it too
    s += p.box(140, 120, 12, 60, 60, 24, SCAN) + p.markLeft(152, 180, 31, 20) + p.markRight(200, 168, 32, 18, "var(--scan-fg)")
    s += p.laptop(14, 203, 12, screenLines(SCREENS.suite, [["var(--term-pass)", 700]]), 92)
    // phone (coming soon), lying on the floor in front
    s += p.box(265, 240, 12, 40, 22, 4, SOON, SOON_EDGE) + p.box(269, 244, 16, 32, 14, 1, SOON, SOON_EDGE)
    // each chip clear of its part, on a short upright leader from the middle of the part's top
    s += p.soonOn([60, 2, 82], w.soon, 40) + p.soonOn([265, 45, 124], w.soon, 34) + p.soonOn([285, 251, 17], w.soon, 44)
    return p.svg(w.label.suite, s)
  },
  // Download: one archive (install.sh names cops_<os>_<arch>), its SHA-256 checked against checksums.txt, three systems.
  download(lang) {
    const p = new Pen(240, 40)
    let s = p.box(0, 0, 0, 280, 220, 12, FLOOR)
    s += p.box(90, 60, 12, 100, 100, 70, T) + p.box(90, 60, 82, 100, 100, 6, SCAN)
    s += p.markLeft(104, 160, 66, 40) + p.rightText(190, 150, 60, "cops_linux_amd64", 8, "var(--text-secondary)", 700)
    s += p.box(30, 170, 12, 50, 30, 4) + p.topText(36, 190, 16, "macOS", 8.5, "var(--text-secondary)", 700, "var(--font-sans)")
    s += p.box(120, 186, 12, 50, 30, 4) + p.topText(126, 206, 16, "Linux", 8.5, "var(--text-secondary)", 700, "var(--font-sans)")
    s += p.box(210, 170, 12, 58, 30, 4) + p.topText(216, 190, 16, "Windows", 8.5, "var(--text-secondary)", 700, "var(--font-sans)")
    s += p.box(206, 40, 12, 66, 60, 3, OK) + p.topText(212, 74, 15, "SHA-256 ok", 8.5, "var(--ok)", 700)
    return p.svg(WORDS[lang].label.download, s)
  },
  // Security: the machine in a closed line; a blue check makes no network call; the data in ~/.cops; a finding
  // names the rule (`aws-access-key-id`) and never the value (README "Rules it keeps").
  machine(lang) {
    const w = WORDS[lang]
    const p = new Pen(240, 40)
    let s = p.box(0, 0, 0, 280, 230, 12, FLOOR)
    s += `<path d="${p.d([p.P(10, 10, 12), p.P(270, 10, 12), p.P(270, 220, 12), p.P(10, 220, 12)])}" fill="none" stroke="var(--scan-600)" stroke-width="1.5" stroke-dasharray="6 5"/>`
    s += p.laptop(40, 130, 12, screenLines(SCREENS.machine, [["var(--code-muted)"]]), 110)
    s += p.cyl(200, 70, 12, 26, 18) + p.cyl(200, 70, 30, 26, 18)
    // on the floor in front of the cylinders, out of reach of the box in front of it
    s += p.topText(172, 104, 12, "~/.cops", 9, "var(--text-secondary)", 700)
    // "no value kept" on the floor in front of the box: on its top the key box stood over it, and the Indonesian
    // words are longer than the box is wide
    s += p.box(160, 150, 12, 102, 50, 30, T) + p.topText(172, 209, 12, w.noValue, 7.4, "var(--text-secondary)")
    // the key box is as long as the rule name it carries
    s += p.box(164, 162, 42, 94, 22, 10, SCAN) + p.topText(169, 177, 52, "aws-access-key-id", 7.4, "var(--scan-fg)", 700)
    return p.svg(w.label.machine, s)
  },
  // Compare: six separate tools, one for each kind Cops covers, beside one command with one gate.
  compare(lang) {
    const w = WORDS[lang]
    const p = new Pen(250, 40)
    let s = p.box(0, 0, 0, 300, 230, 12, FLOOR)
    const at = [
      [20, 20],
      [80, 20],
      [20, 80],
      [80, 80],
      [20, 140],
      [80, 140],
    ]
    at.forEach(([x, y], i) => {
      const h = 20 + (i % 3) * 10
      s += p.box(x, y, 12, 44, 44, h, T) + p.topText(x + 5, y + 25, 12 + h, w.kinds[i], 6.8, "var(--text-secondary)", 700, "var(--font-sans)")
    })
    s += p.box(180, 60, 12, 90, 90, 64, SCAN) + p.markLeft(196, 150, 56, 44)
    s += p.box(194, 166, 12, 72, 30, 18, INK) + p.topText(200, 185, 30, w.oneGate, 9, "var(--on-ink)", 700, "var(--font-sans)")
    return p.svg(w.label.compare, s)
  },
  // Pricing: the free command line is the base; Pro and Team are not built yet (docs/plan.md, paid plan), so
  // they are dashed and carry "Coming soon" (S1); each plinth is named.
  pricing(lang) {
    const w = WORDS[lang]
    const p = new Pen(240, 40)
    let s = p.box(0, 0, 0, 280, 230, 12, FLOOR)
    s += p.box(50, 50, 12, 180, 140, 26, T) + p.topText(60, 182, 38, w.free, 10, "var(--text-primary)", 700, "var(--font-sans)")
    s += p.box(70, 70, 38, 140, 96, 22, SOON, SOON_EDGE) + p.topText(80, 158, 60, w.pro, 10, "var(--text-secondary)", 700, "var(--font-sans)")
    s += p.box(90, 90, 60, 100, 50, 20, SOON, SOON_EDGE) + p.topText(100, 124, 80, w.team, 10, "var(--text-secondary)", 700, "var(--font-sans)")
    // the chip stands clear of the plinths and their names, on a leader from the top of Team
    s += p.soonOn([140, 115, 80], w.soon, 66)
    return p.svg(w.label.pricing, s)
  },
  // Docs: the README with the first two commands (README "First steps"), beside `cops --help` as Cops prints it.
  docs(lang) {
    const w = WORDS[lang]
    const p = new Pen(240, 40)
    let s = p.box(0, 0, 0, 280, 230, 12, FLOOR)
    for (let i = 0; i < 4; i++) s += p.box(30, 40, 12 + i * 8, 110, 140, 8, i === 3 ? SCAN : T)
    s += p.topText(40, 96, 44, "README", 11, "var(--scan-fg)", 700)
    s += p.topText(40, 112, 44, w.firstSteps, 8, "var(--text-muted)", 600, "var(--font-sans)")
    s += p.topText(40, 126, 44, "cops update --data", 8, "var(--text-secondary)")
    s += p.topText(40, 138, 44, "cops blue check", 8, "var(--text-secondary)")
    s += p.laptop(160, 120, 12, screenLines(SCREENS.docs, [["var(--code-muted)"]]), 116)
    return p.svg(w.label.docs, s)
  },
}

/** The SVG of one scene in one language. */
export function scene(name: SceneName, lang: Lang): string {
  return scenes[name](lang)
}

export const SCENE_NAMES = Object.keys(scenes) as SceneName[]

/** The solids and links of one scene, as it draws them (for test/art.test.ts). */
export function sceneData(name: SceneName, lang: Lang): SceneData {
  scenes[name](lang)
  const pen = lastPen!
  return { parts: pen.parts, links: pen.links, labels: pen.labels, origin: [pen.ox, pen.oy], ground: pen.ground }
}
