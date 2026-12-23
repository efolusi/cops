import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { LANGS, PAGES, pathOf, type Lang, type Page } from "../../lib/site/i18n"
import { Chrome, COLOUR, type Tab, type View } from "./chrome"

// What the browser computed on the built site: the tests run against SITE_URL (a `next start` of the production
// build; CI starts one after `pnpm run build`). Each test names the mistake a person saw on a page.

const SITE = process.env.SITE_URL
if (!SITE) throw new Error("SITE_URL is not set: start the built site (next start) and point SITE_URL at it")

const ALL: Page[] = [...PAGES, "states"]
const THEMES = ["light", "dark"] as const
const every = (widths: number[]) => LANGS.flatMap((lang) => THEMES.flatMap((theme) => widths.flatMap((width) => ALL.map((page) => ({ lang, page, view: { width, theme } as View })))))
const where = (lang: Lang, page: Page, view: View) => `${pathOf(lang, page)} ${view.width}px ${view.theme}`

let chrome: Chrome
beforeAll(async () => {
  chrome = await Chrome.start()
})
afterAll(async () => {
  await chrome?.stop()
})

async function onEach(widths: number[], check: (tab: Tab, at: string) => Promise<void>) {
  for (const { lang, page, view } of every(widths)) {
    const tab = await chrome.open(SITE + pathOf(lang, page), view)
    try {
      await check(tab, where(lang, page, view))
    } finally {
      await tab.close()
    }
  }
}

describe("the primary button", () => {
  // Seen: the orange-brown button carried a drop shadow; the design has none, in any state or size.
  it("has no shadow at rest, hovered, focused or pressed, large or small", async () => {
    await onEach([1440, 390], async (tab, at) => {
      const read = () => tab.ev<string[]>(`[...document.querySelectorAll('.btn-primary')].map((b) => getComputedStyle(b).boxShadow)`)
      const rest = await read()
      expect(rest.length, `${at}: no primary button`).toBeGreaterThan(0)
      for (const states of [["hover"], ["focus", "focus-visible"], ["active"], ["hover", "active", "focus", "focus-visible"]]) {
        await tab.force(".btn-primary", states)
        for (const shadow of await read()) expect(shadow, `${at} :${states.join(":")}`).toBe("none")
      }
      for (const shadow of rest) expect(shadow, `${at} at rest`).toBe("none")
    })
  })
})

describe("an icon on a tile", () => {
  // Seen: a pale mark on a light tile, and a black mark on a dark one. Every icon that sits on its own tile (a
  // disc, a glyph tile, an icon button, a brand tile) reaches 3:1 against the tile, at rest and while hovered or
  // pressed. A drawn icon is measured by its colour; a brand mark by its pixels, drawn as the page draws it (its
  // filter and its plate), taking the colour that 90 of 100 of its pixels reach.
  const MEASURE = `(async () => {
    ${COLOUR}
    const out = [];
    const tileOf = (el) => { for (let e = el.parentElement, d = 0; e && d < 4; e = e.parentElement, d++) { if (rgba(getComputedStyle(e).backgroundColor)[3] > 0) { const r = e.getBoundingClientRect(); return r.width <= 96 && r.height <= 96 ? e : null; } } return null; };
    for (const icon of document.querySelectorAll('.i')) {
      const r = icon.getBoundingClientRect(); if (!r.width || getComputedStyle(icon).visibility === 'hidden') continue;
      const tile = tileOf(icon); if (!tile) continue;
      const bg = behind(tile);
      out.push({ what: 'icon "' + label(icon) + '"', r: ratio(blend(rgba(getComputedStyle(icon).color), bg), bg) });
    }
    for (const img of document.querySelectorAll('.brandtile img, .brand-img')) {
      const r = img.getBoundingClientRect(); if (!r.width) continue;
      await img.decode().catch(() => 0);
      const cs = getComputedStyle(img);
      const bg = behind(img);
      const k = 2, w = Math.round(r.width * k), h = Math.round(r.height * k);
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const ctx = cv.getContext('2d'); ctx.filter = cs.filter === 'none' ? 'none' : cs.filter;
      const pad = parseFloat(cs.paddingLeft) * k;
      ctx.drawImage(img, pad, pad, w - 2 * pad, h - 2 * pad);
      const px = ctx.getImageData(0, 0, w, h).data; const rs = [];
      for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 128) rs.push(ratio(blend([px[i], px[i + 1], px[i + 2], px[i + 3] / 255], bg), bg));
      rs.sort((a, b) => a - b);
      out.push({ what: 'mark "' + label(img) + '"', r: rs.length ? rs[Math.floor(rs.length * 0.9)] : 0 });
    }
    return out;
  })()`

  it("reaches 3:1 against its tile, at rest and in the hover and pressed states", async () => {
    let seen = 0
    await onEach([1440, 390], async (tab, at) => {
      for (const states of [[], ["hover", "active"]]) {
        if (states.length) await tab.force("a, button, summary, .brandtile", states)
        for (const { what, r } of await tab.ev<{ what: string; r: number }[]>(MEASURE)) {
          seen++
          expect(r, `${at} ${states.join(":") || "rest"}: ${what} is ${r.toFixed(2)}:1`).toBeGreaterThanOrEqual(3)
        }
      }
    })
    expect(seen).toBeGreaterThan(100)
  })
})

describe("the focus ring", () => {
  // Seen: a browser-blue ring after Tab or an arrow key. Every stop the keyboard reaches, the phone menu
  // included, shows the design's ring (2 px solid, the scan blue, or its light ink on the dark code surface),
  // never the browser's own (outline style auto).
  it("is the design's ring at every Tab stop", async () => {
    await onEach([1440, 390], async (tab, at) => {
      const rings = await tab.ev<string[]>(`(() => { const p = document.createElement('i'); document.body.append(p); const c = (v) => { p.style.color = v; return getComputedStyle(p).color; }; const out = [c('var(--scan-600)'), c('var(--term-focus)')]; p.remove(); return out; })()`)
      const seen = new Set<string>()
      let menuOpened = false
      for (let i = 0; i < 200; i++) {
        await tab.tab()
        const stop = await tab.ev<{ key: string; name: string; style: string; width: string; color: string; visible: boolean } | null>(`(() => {
          const e = document.activeElement; if (!e || e === document.body) return null;
          const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
          return { key: e.outerHTML.slice(0, 80) + r.x + ',' + (r.y + scrollY), name: e.tagName.toLowerCase() + ' ' + (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 30), style: cs.outlineStyle, width: cs.outlineWidth, color: cs.outlineColor, visible: e.matches(':focus-visible') };
        })()`)
        if (!stop || seen.has(stop.key)) break
        seen.add(stop.key)
        expect(stop.visible, `${at}: ${stop.name} has focus without :focus-visible`).toBe(true)
        expect(stop.style, `${at}: ${stop.name} shows the browser's ring`).toBe("solid")
        expect(stop.width, `${at}: ${stop.name}`).toBe("2px")
        expect(rings, `${at}: ${stop.name} ring colour ${stop.color}`).toContain(stop.color)
        if (!menuOpened && stop.name.startsWith("button") && (await tab.ev<boolean>(`document.activeElement.classList.contains('menu-btn')`))) {
          await tab.key("Enter", "Enter", 13)
          menuOpened = true
        }
      }
      expect(seen.size, `${at}: the keyboard reached nothing`).toBeGreaterThan(10)
      // An arrow key from the top of the page moves no focus onto an element with the browser's ring.
      await tab.ev(`document.activeElement?.blur(); scrollTo(0, 0); 1`)
      await tab.key("ArrowDown", "ArrowDown", 40)
      expect(await tab.ev<string>(`document.activeElement === document.body ? 'body' : getComputedStyle(document.activeElement).outlineStyle`), at).not.toBe("auto")
    })
  })
})

describe("controls drawn by the browser", () => {
  // Seen: native parts in the design's place (a select, a details marker, the scrollbar, a checkbox, a
  // button's own face, the blue flash a phone puts over a tapped control). Every control is the design's.
  it("are none: every control is drawn by the site", async () => {
    await onEach([1440, 390], async (tab, at) => {
      const r = await tab.ev<{ formControls: string[]; nativeButtons: string[]; markers: string[]; flash: string[]; scrollbar: string }>(`(() => {
        const name = (e) => e.tagName.toLowerCase() + ' ' + (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 30);
        const controls = [...document.querySelectorAll('a[href], button, summary')];
        return {
          formControls: [...document.querySelectorAll('select, input, textarea, progress, meter')].map(name),
          nativeButtons: [...document.querySelectorAll('button')].filter((b) => getComputedStyle(b).appearance !== 'none').map(name),
          markers: [...document.querySelectorAll('summary')].filter((s) => getComputedStyle(s).display === 'list-item').map(name),
          flash: controls.filter((c) => getComputedStyle(c).webkitTapHighlightColor !== 'rgba(0, 0, 0, 0)').map(name),
          scrollbar: getComputedStyle(document.documentElement).scrollbarColor,
        };
      })()`)
      expect(r.formControls, `${at}: a form control`).toEqual([])
      expect(r.nativeButtons, `${at}: a button with the browser's face`).toEqual([])
      expect(r.markers, `${at}: a details marker`).toEqual([])
      expect(r.flash, `${at}: the tap flash`).toEqual([])
      expect(r.scrollbar, `${at}: the browser's scrollbar colours`).not.toBe("auto")
    })
  })

  // Seen: numbered steps drawn like the primary button, which looked clickable and were not. Only a control
  // shows the hand cursor, and nothing that is not a control is filled with the button's ink.
  it("look like controls only where they are controls", async () => {
    await onEach([1440], async (tab, at) => {
      const r = await tab.ev<{ hand: string[]; inked: string[] }>(`(() => {
        const name = (e) => e.tagName.toLowerCase() + '.' + [...e.classList].join('.') + ' ' + (e.textContent || '').trim().slice(0, 20);
        const control = (e) => !!e.closest('a[href], button, summary, label, [role=button]');
        const ink = getComputedStyle(document.querySelector('.btn-primary')).backgroundColor;
        const hand = [], inked = [];
        for (const e of document.querySelectorAll('main *, header *, footer *')) {
          // the states page shows specimens of the controls on purpose, drawn but inert
          if (e.closest('svg') || e.closest('[inert]')) continue;
          const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); if (!r.width) continue;
          if (cs.cursor === 'pointer' && !control(e)) hand.push(name(e));
          if (cs.backgroundColor === ink && !control(e) && r.width < 120 && r.height < 120 && e.textContent.trim()) inked.push(name(e));
        }
        return { hand, inked };
      })()`)
      expect(r.hand, `${at}: a hand cursor on something that is not a control`).toEqual([])
      expect(r.inked, `${at}: a small ink-filled shape that is not a control`).toEqual([])
    })
  })
})

describe("a label in a picture", () => {
  // Seen: the tray's name cut by the laptop standing on its corner, and the rule names under the gate's beam. No
  // word of a picture lies under a part drawn after it: a face of a box (a filled path), not counting the see-through
  // faces of a part not built yet, the glass of the scan, or the moving beam.
  it("is not covered by a part drawn in front of it", async () => {
    let labels = 0
    await onEach([1440], async (tab, at) => {
      const r = await tab.ev<{ n: number; covered: string[] }>(`(() => {
        const covered = []; let n = 0;
        for (const svg of document.querySelectorAll('[data-motion] svg')) {
          svg.scrollIntoView({ block: 'center' });
          for (const t of svg.querySelectorAll('text')) {
            n++;
            // the middle of each letter, where the browser drew it (a turned label's box is wider than the label)
            const m = t.getScreenCTM(); let hits = 0;
            for (let i = 0; i < t.getNumberOfChars(); i++) {
              if (!t.textContent[i].trim()) continue;
              const r = t.getExtentOfChar(i); const x = r.x + r.width / 2, y = r.y + r.height / 2;
              const e = document.elementFromPoint(m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f);
              if (!e || e === t || !svg.contains(e) || !(t.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
              const fill = e.getAttribute('fill') || '';
              if (e.tagName === 'path' && fill && fill !== 'none' && !/glass|iso-soon/.test(fill) && !e.getAttribute('opacity') && !e.closest('.scan-beam')) hits++;
            }
            if (hits) covered.push(t.textContent + ' (' + hits + ' letters)');
          }
        }
        return { n, covered };
      })()`)
      labels += r.n
      expect(r.covered, `${at}: a covered label`).toEqual([])
    })
    expect(labels).toBeGreaterThan(100)
  })
})

describe("a label in a picture, at its edges", () => {
  // Seen: "exit 9" and "exit 0" running onto the edge of their cube, "no value kept" on the dashed frame. Each label
  // keeps 4 px (at the page's own scale) inside the face it lies on, and 4 px from every dashed line that shows
  // beside it. Chips and flags carry their own plate and are left out.
  const MARGIN = 4
  const CHECK = `(() => {
    const M = ${MARGIN}, out = []; let n = 0;
    const pts = (d) => { if (/[^MLZ\\d\\s.,-]/.test(d)) return null; const p = []; for (const [, c, v] of d.matchAll(/([MLZ])([^MLZ]*)/g)) { if (c === 'Z') continue; const k = v.trim().split(/[\\s,]+/).map(Number); p.push([k[0], k[1]]); } return p; };
    const scr = (el, [x, y]) => { const m = el.getScreenCTM(); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; };
    const near = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; const t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0; return [a[0] + t * dx, a[1] + t * dy]; };
    const inside = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c; } return c; };
    for (const svg of document.querySelectorAll('[data-motion] svg')) {
      svg.scrollIntoView({ block: 'center' });
      const lines = [...svg.querySelectorAll('path[stroke-dasharray]')].filter((p) => !p.closest('.flag, .scan-beam') && !/glass/.test(p.getAttribute('fill') || '')).map((p) => { const q = pts(p.getAttribute('d')) || []; const s = q.map((v) => scr(p, v)); if (/Z/.test(p.getAttribute('d'))) s.push(s[0]); return { p, s }; });
      for (const t of svg.querySelectorAll('text')) {
        if (t.closest('.flag') || t.parentElement.querySelector(':scope > rect')) continue;
        n++;
        const probe = [];
        for (let i = 0; i < t.getNumberOfChars(); i++) { if (!t.textContent[i].trim()) continue; const r = t.getExtentOfChar(i); for (const [x, y] of [[r.x, r.y], [r.x + r.width, r.y], [r.x, r.y + r.height], [r.x + r.width, r.y + r.height]]) probe.push(scr(t, [x, y])); }
        const b = t.getBoundingClientRect();
        const face = document.elementsFromPoint(b.left + b.width / 2, b.top + b.height / 2).find((e) => e !== t && e.tagName === 'path' && svg.contains(e) && (e.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING) && (e.getAttribute('fill') || 'none') !== 'none' && !/glass/.test(e.getAttribute('fill')) && !e.closest('.scan-beam, .flag'));
        const fp = face && pts(face.getAttribute('d'));
        let worst = Infinity, why = '';
        if (fp) {
          const poly = fp.map((v) => scr(face, v));
          for (const p of probe) {
            if (!inside(p, poly)) { worst = -1; why = 'runs off its face'; break; }
            for (let i = 0; i < poly.length; i++) { const q = near(p, poly[i], poly[(i + 1) % poly.length]); const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < worst) { worst = d; why = 'near the edge of its face'; } }
          }
        } else { out.push(t.textContent.trim() + ': no face under it'); continue; }
        for (const { p: line, s } of lines) for (let i = 1; i < s.length; i++) for (const p of probe) {
          const q = near(p, s[i - 1], s[i]); const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
          if (d >= M || d >= worst) continue;
          // a line hidden behind a part there does not count
          const top = document.elementsFromPoint(q[0], q[1]).find((e) => e !== t && svg.contains(e) && e.tagName !== 'text');
          if (top === line) { worst = d; why = 'near a dashed line'; }
        }
        if (worst < M) out.push(t.textContent.trim() + ': ' + why + ', ' + Math.max(0, worst).toFixed(1) + ' px');
      }
    }
    return { n, out };
  })()`

  it("keeps 4 px from the edges of its face and from the lines beside it", async () => {
    let labels = 0
    await onEach([1440], async (tab, at) => {
      const r = await tab.ev<{ n: number; out: string[] }>(CHECK)
      labels += r.n
      expect(r.out, `${at}: a label too close to an edge`).toEqual([])
    })
    expect(labels).toBeGreaterThan(100)
  })
})

describe("the page at phone width", () => {
  // Seen on other sites: one wide element (a table, a code block, a picture, a long unbroken word) pushes the page
  // past the screen, so the reader has to scroll sideways. At 390 px nothing is wider than the viewport, on any
  // page, in either language and theme. The widest offending element is named so the fix is quick.
  it("never scrolls sideways at 390 px", async () => {
    await onEach([390], async (tab, at) => {
      const r = await tab.ev<{ over: number; worst: string }>(`(() => {
        const doc = document.documentElement;
        const over = Math.round(doc.scrollWidth - doc.clientWidth);
        let worst = '';
        if (over > 1) {
          const w = doc.clientWidth;
          let most = 1;
          for (const el of document.body.querySelectorAll('*')) {
            const b = el.getBoundingClientRect();
            const past = Math.round(b.right - w);
            if (past > most) { most = past; worst = el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\\s+/).join('.') : '') + ' +' + past + 'px'; }
          }
        }
        return { over, worst };
      })()`)
      expect(r.over, `${at}: ${r.over}px wider than the screen (${r.worst})`).toBeLessThanOrEqual(1)
    })
  })
})

describe("the home hero on a tall window", () => {
  // Seen: on a 1440x1300 window the hero stretched to fill the viewport, leaving ~500 px of empty page below its
  // content before the next section. The hero fills the first screen on a normal monitor but is capped, so its box
  // never runs far past its content. The empty band below the content (its bottom padding) stays small at any height.
  it("leaves no void below its content", async () => {
    const TALL = 1300
    for (const lang of LANGS) {
      for (const theme of THEMES) {
        const tab = await chrome.open(SITE + pathOf(lang, "index"), { width: 1440, theme })
        try {
          await tab.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: TALL, deviceScaleFactor: 1, mobile: false })
          const at = `${pathOf(lang, "index")} 1440x${TALL} ${theme}`
          const r = await tab.ev<{ heroHeight: number; void: number }>(`(() => {
            const hero = document.querySelector('.pg-index .hero');
            const wrap = hero.querySelector(':scope > .wrap');
            const hb = hero.getBoundingClientRect(), wb = wrap.getBoundingClientRect();
            return { heroHeight: Math.round(hb.height), void: Math.round(hb.bottom - wb.bottom) };
          })()`)
          // The hero box tracks its content: below the content sits only its bottom padding (72 px) plus a little
          // slack, never the old ~500 px void from min-height stretching to a tall viewport. The hero's own height
          // may be larger when the content is taller (a longer language), which is content, not a stretch.
          expect(r.void, `${at}: ${r.void}px of empty page below the hero content (hero ${r.heroHeight}px tall)`).toBeLessThanOrEqual(140)
        } finally {
          await tab.close()
        }
      }
    }
  })
})

describe("the picture motion", () => {
  // These read the motion itself, so they open with motion on (the other tests read a still page).
  const MOTION_PAGES: Page[] = [...PAGES, "states"]
  async function onMotion(check: (tab: Tab, at: string) => Promise<void>) {
    for (const lang of LANGS) {
      for (const page of MOTION_PAGES) {
        const tab = await chrome.open(SITE + pathOf(lang, page), { width: 1440, theme: "light", motion: true })
        try {
          await check(tab, `${pathOf(lang, page)} 1440px`)
        } finally {
          await tab.close()
        }
      }
    }
  }

  // The pause button is gone (owner 2026-12-24); the motion meets WCAG 2.2.2 on its own. Every animated part of a
  // picture runs a finite number of times and comes to rest within 5 s of the page load. Checked by the stylesheet
  // the browser computed, so a later edit that makes a part loop or run past 5 s is caught.
  it("runs once and rests within 5 s on every page", async () => {
    let seen = 0
    await onMotion(async (tab, at) => {
      const parts = await tab.ev<{ sel: string; iterations: string; total: number }[]>(`[...document.querySelectorAll('[data-motion] .scan-beam, [data-motion] .probe, [data-motion] .flag')].map((p) => {
        const cs = getComputedStyle(p);
        const ms = (v) => v.split(',').map((s) => (s.trim().endsWith('ms') ? parseFloat(s) : parseFloat(s) * 1000));
        const dur = Math.max(...ms(cs.animationDuration)), del = Math.max(...ms(cs.animationDelay));
        return { sel: p.getAttribute('class'), iterations: cs.animationIterationCount, total: dur + del };
      })`)
      for (const p of parts) {
        seen++
        expect(p.iterations, `${at}: "${p.sel}" loops (${p.iterations}) instead of running once`).not.toContain("infinite")
        expect(p.total, `${at}: "${p.sel}" rests after ${p.total}ms, past 5 s`).toBeLessThanOrEqual(5000)
      }
    })
    expect(seen, "no animated picture part was found with motion on").toBeGreaterThan(0)
  })

  // Seen in the old design: the only way to replay the motion was to reload. It now plays again when the visitor
  // points at the picture or focuses it (and on scroll back into view, the same path). After the motion has rested,
  // a hover and a focus each start it over.
  it("plays again on hover and on focus", async () => {
    let checked = 0
    await onMotion(async (tab, at) => {
      const has = await tab.ev<boolean>(`!!document.querySelector('[data-motion] .scan-beam, [data-motion] .probe, [data-motion] .flag')`)
      if (!has) return
      // Wait until the replay controller has hydrated and attached its listeners, so the dispatch below is not lost.
      const ready = await tab.ev<boolean>(`(async () => {
        for (let i = 0; i < 100; i++) {
          if (document.documentElement.dataset.motionReplay === 'ready') return true;
          await new Promise((r) => setTimeout(r, 50));
        }
        return false;
      })()`)
      expect(ready, `${at}: the motion-replay controller did not become ready`).toBe(true)
      for (const how of ["pointerenter", "focusin"]) {
        const running = await tab.ev<boolean>(`(async () => {
          const fig = [...document.querySelectorAll('[data-motion]')].find((f) => f.querySelector('.scan-beam, .probe, .flag'));
          for (const a of fig.getAnimations({ subtree: true })) a.finish();
          const Ctor = '${how}' === 'focusin' ? FocusEvent : PointerEvent;
          fig.dispatchEvent(new Ctor('${how}', { bubbles: true }));
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          const parts = fig.querySelectorAll('.scan-beam, .probe, .flag');
          return [...parts].some((p) => p.getAnimations().some((a) => a.playState === 'running'));
        })()`)
        expect(running, `${at}: the motion did not replay on ${how}`).toBe(true)
        checked++
      }
    })
    expect(checked, "no page with motion was checked for replay").toBeGreaterThan(0)
  })
})

