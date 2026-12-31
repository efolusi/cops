import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { COMMON, LANGS, PAGES, pathOf, type Lang, type Page } from "../../lib/site/i18n"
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
  // past the screen, so the reader has to scroll sideways. At 320, 390 and 430 px nothing is wider than the viewport,
  // on any page, in either language and theme, with the phone menu closed and open (the headless scrollbar is hidden
  // at launch, Meridian MD391, so it does not add width here). The widest offending element is named so the fix is
  // quick.
  const OVER = `(() => {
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
  })()`
  it("never scrolls sideways at 320, 390 and 430 px, menu closed and open", async () => {
    await onEach([320, 390, 430], async (tab, at) => {
      const closed = await tab.ev<{ over: number; worst: string }>(OVER)
      expect(closed.over, `${at} (menu closed): ${closed.over}px wider than the screen (${closed.worst})`).toBeLessThanOrEqual(1)
      // open the phone menu and measure again (the open menu is a full-width overlay; it must not add width either)
      await tab.ev(`document.querySelector('.menu-btn')?.click(); 1`)
      for (let i = 0; i < 50 && (await tab.ev<boolean>(`document.querySelector('.mnav')?.hasAttribute('hidden') !== false`)); i++) await new Promise((r) => setTimeout(r, 20))
      const open = await tab.ev<{ over: number; worst: string }>(OVER)
      expect(open.over, `${at} (menu open): ${open.over}px wider than the screen (${open.worst})`).toBeLessThanOrEqual(1)
    })
  })
})

describe("a terminal with columns", () => {
  // Seen: at 500 px a long line wrapped and the help table lost its columns. Each line stays one line, but
  // for a fix, which is a sentence and wraps; the block scrolls in its own box with the arrow keys, and the page does not scroll sideways.
  it("keeps its columns, wraps a fix and scrolls in its own box by keyboard, at 390 and 500 px", async () => {
    for (const lang of LANGS) {
      for (const page of ["index", "docs"] as const) {
        for (const width of [390, 500]) {
          const at = `${pathOf(lang, page)} ${width}px`
          const tab = await chrome.open(SITE + pathOf(lang, page), { width, theme: "light" })
          try {
            const n = await tab.ev<number>(`document.querySelectorAll('.term pre.columns').length`)
            expect(n, `${at}: no terminal with columns`).toBeGreaterThan(0)
            let scrolled = 0
            for (let i = 0; i < n; i++) {
              const m = await tab.ev<{ wraps: string; inner: number; page: number; focused: boolean; cut: string[]; wrapped: number }>(`(() => {
                const pre = document.querySelectorAll('.term pre.columns')[${i}];
                const doc = document.documentElement;
                pre.scrollIntoView({ block: 'center', behavior: 'instant' }); pre.focus({ preventScroll: true });
                const edge = pre.getBoundingClientRect().left + pre.clientWidth;
                const fixes = [...pre.querySelectorAll('.sentence')];
                const cut = fixes.filter((f) => f.getBoundingClientRect().right > edge + 1).map((f) => f.textContent.slice(0, 30));
                const wrapped = fixes.filter((f) => f.getBoundingClientRect().height > 1.5 * parseFloat(getComputedStyle(f).lineHeight)).length;
                return { cut, wrapped, wraps: getComputedStyle(pre).whiteSpace, inner: pre.scrollWidth - pre.clientWidth, page: Math.round(doc.scrollWidth - doc.clientWidth), focused: document.activeElement === pre };
              })()`)
              expect(m.wraps, `${at}: block ${i} wraps its lines`).toBe("pre")
              expect(m.page, `${at}: the page scrolls sideways`).toBeLessThanOrEqual(1)
              expect(m.focused, `${at}: block ${i} takes no focus`).toBe(true)
              expect(m.cut, `${at}: a fix runs past the box`).toEqual([])
              if (page === "index" && i === 0) expect(m.wrapped, `${at}: no fix wraps`).toBeGreaterThan(0)
              if (m.inner <= 0) continue // every line fits: nothing to scroll
              await tab.key("ArrowRight", "ArrowRight", 39)
              const moved = await tab.ev<number>(`(async () => {
                const pre = document.querySelectorAll('.term pre.columns')[${i}];
                for (let k = 0; k < 50 && pre.scrollLeft === 0; k++) await new Promise((r) => setTimeout(r, 20));
                return pre.scrollLeft;
              })()`)
              expect(moved, `${at}: the arrow key did not scroll block ${i}`).toBeGreaterThan(0)
              scrolled++
            }
            expect(scrolled, `${at}: no block is wider than its box`).toBeGreaterThan(0)
          } finally {
            await tab.close()
          }
        }
      }
    }
  })
})

describe("the header fold (cops keeps 860)", () => {
  // cops's Indonesian bar fits at 860 (measured live: Download ends ~16px inside, 46.7px nav-to-tools gap), so the
  // fold stays at 860 (the standard's floor; the fold is per site, Meridian MD394/header note). At 860 the full bar
  // shows with no sideways scroll; one pixel below, the menu button shows and the nav and bar tools are gone.
  for (const lang of LANGS) {
    it(`shows the full bar at 860 and the menu at 859 (${lang})`, async () => {
      const a = await chrome.open(SITE + pathOf(lang, "index"), { width: 860, theme: "light" })
      try {
        const r = await a.ev<{ navShown: boolean; menuShown: boolean; over: number }>(`(() => {
          const nav = document.querySelector('.site-header .nav-links');
          const menu = document.querySelector('.site-header .menu-btn');
          const doc = document.documentElement;
          return { navShown: !!nav && getComputedStyle(nav).display !== 'none' && nav.getBoundingClientRect().width > 0, menuShown: !!menu && getComputedStyle(menu).display !== 'none', over: Math.round(doc.scrollWidth - doc.clientWidth) };
        })()`)
        expect(r.navShown, `${lang} @860: the four nav links show`).toBe(true)
        expect(r.menuShown, `${lang} @860: the menu button is hidden`).toBe(false)
        expect(r.over, `${lang} @860: ${r.over}px wider than the screen`).toBeLessThanOrEqual(1)
      } finally {
        await a.close()
      }
      const b = await chrome.open(SITE + pathOf(lang, "index"), { width: 859, theme: "light" })
      try {
        const r = await b.ev<{ navShown: boolean; menuShown: boolean }>(`(() => {
          const nav = document.querySelector('.site-header .nav-links');
          const menu = document.querySelector('.site-header .menu-btn');
          return { navShown: !!nav && getComputedStyle(nav).display !== 'none', menuShown: !!menu && getComputedStyle(menu).display !== 'none' };
        })()`)
        expect(r.navShown, `${lang} @859: the nav is hidden`).toBe(false)
        expect(r.menuShown, `${lang} @859: the menu button shows`).toBe(true)
      } finally {
        await b.close()
      }
    })
  }
})

describe("the theme control in the first frame, without script (header standard)", () => {
  // The regression that v0.4.9 shipped: a single React-driven glyph showed the light default (moon + "Switch to dark
  // theme") until hydration, so a dark first load and a script-off load were wrong. Both states must be in the markup
  // and chosen by CSS on data-theme / prefers-color-scheme. This loads with script OFF (no data-theme, no React), so
  // it reads exactly the no-script and first-painted frame: the sun with "Switch to light theme" on a dark page, the
  // moon with "Switch to dark theme" on a light page.
  const STATE = `(() => {
    const btn = document.querySelector('.head-actions .theme-btn');
    const states = [...btn.querySelectorAll('.th-state')];
    const shown = states.filter((s) => getComputedStyle(s).display !== 'none');
    return {
      hasBoth: !!btn.querySelector('.th-dark') && !!btn.querySelector('.th-light'),
      noAriaLabel: !btn.getAttribute('aria-label'),
      dataTheme: document.documentElement.getAttribute('data-theme'),
      shownCount: shown.length,
      shownClass: shown[0] ? (shown[0].classList.contains('th-light') ? 'light' : 'dark') : null,
      shownName: shown[0] ? shown[0].querySelector('.sr').textContent.trim() : null,
    };
  })()`
  for (const lang of LANGS) {
    const t = COMMON[lang]
    for (const theme of ["light", "dark"] as const) {
      it(`shows the matching icon and name with script off (${lang} ${theme})`, async () => {
        const tab = await chrome.open(SITE + pathOf(lang, "index"), { width: 1440, theme }, { noScript: true })
        try {
          const s = await tab.ev<{ hasBoth: boolean; noAriaLabel: boolean; dataTheme: string | null; shownCount: number; shownClass: string | null; shownName: string | null }>(STATE)
          expect(s.hasBoth, `${lang} ${theme}: both theme states are in the markup`).toBe(true)
          expect(s.noAriaLabel, `${lang} ${theme}: the name is the visible text, not a single aria-label`).toBe(true)
          expect(s.dataTheme, `${lang} ${theme}: no data-theme is set with script off`).toBe(null)
          expect(s.shownCount, `${lang} ${theme}: exactly one state shows`).toBe(1)
          expect(s.shownClass, `${lang} ${theme}: the shown state matches the page`).toBe(theme === "dark" ? "light" : "dark")
          expect(s.shownName, `${lang} ${theme}: the shown name`).toBe(theme === "dark" ? t.toLight : t.toDark)
        } finally {
          await tab.close()
        }
      })
    }
  }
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


// Measures the two precision changes of this build on the rendered home page, failing on any 1 px drift.
async function onIndex(widths: number[], check: (tab: Tab, at: string) => Promise<void>) {
  for (const lang of LANGS) {
    for (const theme of THEMES) {
      for (const width of widths) {
        const tab = await chrome.open(SITE + pathOf(lang, "index"), { width, theme })
        try {
          await check(tab, `${pathOf(lang, "index")} ${width}px ${theme}`)
        } finally {
          await tab.close()
        }
      }
    }
  }
}

describe("the home FAQ heading above its questions", () => {
  // The heading block (icon tile, title, lead) sits above the questions, which run the full width below it. The
  // title, the lead and the first question share one left edge; every chevron shares the content column's right
  // edge; and the lead-to-first-question gap equals the section heading-to-content token the other sections use.
  const MEASURE = `(() => {
    const faq = document.querySelector('#faq');
    const h2 = faq.querySelector('.faq-head h2');
    const lead = faq.querySelector('.faq-head .t-lead');
    const list = faq.querySelector('.faq');
    const summaries = [...faq.querySelectorAll('.faq > details > summary')];
    const textLeft = (el) => {
      for (const n of el.childNodes) {
        if (n.nodeType === 3 && n.textContent.trim()) { const r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect().left; }
      }
      return el.getBoundingClientRect().left;
    };
    return {
      h2Left: h2.getBoundingClientRect().left,
      leadLeft: lead.getBoundingClientRect().left,
      qLeft: textLeft(summaries[0]),
      chevRights: summaries.map((s) => s.querySelector('.tw').getBoundingClientRect().right),
      listRight: list.getBoundingClientRect().right,
      gap: list.getBoundingClientRect().top - lead.getBoundingClientRect().bottom,
      headGap: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--head-gap')),
      questions: summaries.length,
    };
  })()`

  it("shares one left edge, one chevron right edge, and the heading-to-content gap", async () => {
    await onIndex([1440, 390], async (tab, at) => {
      const m = await tab.ev<{ h2Left: number; leadLeft: number; qLeft: number; chevRights: number[]; listRight: number; gap: number; headGap: number; questions: number }>(MEASURE)
      expect(m.questions, `${at}: the five questions`).toBe(5)
      expect(Math.abs(m.h2Left - m.leadLeft), `${at}: h2 left ${m.h2Left} vs lead left ${m.leadLeft}`).toBeLessThanOrEqual(1)
      expect(Math.abs(m.h2Left - m.qLeft), `${at}: h2 left ${m.h2Left} vs first question text left ${m.qLeft}`).toBeLessThanOrEqual(1)
      expect(Math.max(...m.chevRights) - Math.min(...m.chevRights), `${at}: chevron right edges spread`).toBeLessThanOrEqual(1)
      expect(Math.abs(Math.max(...m.chevRights) - m.listRight), `${at}: chevron right vs content column right ${m.listRight}`).toBeLessThanOrEqual(1)
      expect(Math.abs(m.gap - m.headGap), `${at}: lead-to-question gap ${m.gap.toFixed(1)} vs --head-gap ${m.headGap}`).toBeLessThanOrEqual(1)
    })
  })
})

describe("the one header standard (form A)", () => {
  // notes/business/efolusi/meridian/research/2026-12-26-header-standard.md. Four nav links, four tools in one
  // order, 44 px control boxes with an even opaque ground, and a phone menu of plain rows. English and Indonesian,
  // light and dark; the desktop at 1440, the phone at 390.
  const NAV = ["index", "pricing", "compare", "docs"] as const

  for (const lang of LANGS) {
    const t = COMMON[lang]
    for (const theme of ["light", "dark"] as const) {
      const at = `${pathOf(lang, "index")} ${theme}`

      it(`has the four nav pages in order and no Download link (${lang} ${theme})`, async () => {
        const tab = await chrome.open(SITE + pathOf(lang, "index"), { width: 1440, theme })
        try {
          const links = await tab.ev<{ text: string; href: string }[]>(
            `[...document.querySelectorAll('.site-header .nav-links a')].map((a) => ({ text: a.textContent.trim(), href: a.getAttribute('href') }))`,
          )
          expect(
            links.map((l) => l.text),
            `${at}: nav texts`,
          ).toEqual(NAV.map((p) => t.nav[p as keyof typeof t.nav]))
          for (let i = 0; i < NAV.length; i++) expect(links[i].href, `${at}: nav target ${NAV[i]}`).toBe(pathOf(lang, NAV[i]))
          expect(
            links.some((l) => new RegExp(`^(${t.download}|${t.downloadCops})$`, "i").test(l.text)),
            `${at}: a Download link is in the nav`,
          ).toBe(false)
        } finally {
          await tab.close()
        }
      })

      it(`has the four tools in order with their names and tooltips (${lang} ${theme})`, async () => {
        const tab = await chrome.open(SITE + pathOf(lang, "index"), { width: 1440, theme })
        try {
          const tools = await tab.ev<{ cls: string; name: string; tip: string | null; href: string | null; text: string }[]>(
            `(() => {
              const shown = (e) => [...e.querySelectorAll('.th-state')].find((x) => getComputedStyle(x).display !== 'none');
              const name = (e) => e.classList.contains('theme-btn') ? (shown(e) ? shown(e).querySelector('.sr').textContent.trim() : '') : (e.getAttribute('aria-label') || '').trim();
              const tip = (e) => e.classList.contains('theme-btn') ? (shown(e) ? shown(e).querySelector('.th-tip').textContent.trim() : null) : e.getAttribute('title');
              return [...document.querySelectorAll('.head-actions > .hide-s')].map((e) => ({ cls: e.className, name: name(e), tip: tip(e), href: e.getAttribute('href'), text: e.textContent.trim() }));
            })()`,
          )
          expect(tools.length, `${at}: language, theme, GitHub, Download`).toBe(4)
          expect(tools[0].cls, `${at}: tool 1 is the language`).toContain("lang-btn")
          expect(tools[0].name, `${at}: language name`).toBe(t.otherLang.name)
          expect(tools[0].tip, `${at}: language tooltip`).toBe(t.otherLang.tip)
          expect(tools[1].cls, `${at}: tool 2 is the theme`).toContain("theme-btn")
          expect([t.toDark, t.toLight], `${at}: theme name ${tools[1].name}`).toContain(tools[1].name)
          expect(tools[1].tip, `${at}: theme tooltip`).toBe(tools[1].name)
          expect(tools[2].cls, `${at}: tool 3 is GitHub`).toContain("github-btn")
          expect(tools[2].name, `${at}: GitHub name`).toBe("GitHub")
          expect(tools[2].tip, `${at}: GitHub tooltip`).toBe("GitHub")
          expect(/github\.com/.test(tools[2].href ?? ""), `${at}: GitHub href`).toBe(true)
          expect(tools[3].cls, `${at}: tool 4 is Download`).toContain("btn-primary")
          expect(tools[3].text, `${at}: Download text`).toBe(t.download)
          expect(tools[3].href, `${at}: Download target`).toBe(pathOf(lang, "download"))
        } finally {
          await tab.close()
        }
      })

      it(`draws the tools 44 px high, theme and GitHub equal, with equal gaps (${lang} ${theme})`, async () => {
        const tab = await chrome.open(SITE + pathOf(lang, "index"), { width: 1440, theme })
        try {
          const m = await tab.ev<{ heights: number[]; gaps: number[]; th: { w: number; h: number; radius: number }; gh: { w: number; h: number; radius: number } }>(`(() => {
            const kids = [...document.querySelector('.head-actions').children].filter((c) => getComputedStyle(c).display !== 'none' && c.getBoundingClientRect().width > 0);
            const rects = kids.map((c) => c.getBoundingClientRect());
            const gaps = []; for (let i = 1; i < rects.length; i++) gaps.push(rects[i].left - rects[i - 1].right);
            const box = (sel) => { const e = document.querySelector('.head-actions ' + sel); const r = e.getBoundingClientRect(); return { w: r.width, h: r.height, radius: parseFloat(getComputedStyle(e).borderTopLeftRadius) }; };
            return { heights: rects.map((r) => r.height), gaps, th: box('.theme-btn'), gh: box('.github-btn') };
          })()`)
          expect(m.heights.length, `${at}: four tools`).toBe(4)
          for (const h of m.heights) expect(Math.abs(h - 44), `${at}: a tool is ${h}px, not 44`).toBeLessThanOrEqual(1)
          expect(Math.max(...m.gaps) - Math.min(...m.gaps), `${at}: gaps ${m.gaps.map((g) => g.toFixed(1)).join(", ")}`).toBeLessThanOrEqual(1)
          expect(Math.abs(m.th.w - m.gh.w), `${at}: theme w ${m.th.w} vs GitHub w ${m.gh.w}`).toBeLessThanOrEqual(1)
          expect(Math.abs(m.th.h - m.gh.h), `${at}: theme h ${m.th.h} vs GitHub h ${m.gh.h}`).toBeLessThanOrEqual(1)
          expect(Math.abs(m.th.radius - m.gh.radius), `${at}: theme radius ${m.th.radius} vs GitHub radius ${m.gh.radius}`).toBeLessThanOrEqual(1)
        } finally {
          await tab.close()
        }
      })

      it(`draws an opaque header ground, no backdrop filter (${lang} ${theme})`, async () => {
        // With a section scrolled under the sticky header, nothing may show through. The ground is one opaque colour
        // across the bar (background alpha 1, no backdrop filter), so the five-x-position sample the standard asks
        // for cannot differ: a translucent ground or a blur would drop the alpha or set a filter here.
        const tab = await chrome.open(SITE + pathOf(lang, "index"), { width: 1440, theme })
        try {
          const g = await tab.ev<{ alpha: number; filter: string }>(`(() => {
            scrollTo(0, 1200);
            const cs = getComputedStyle(document.querySelector('.site-header'));
            const m = (cs.backgroundColor.match(/[\\d.]+/g) || []).map(Number);
            return { alpha: m.length === 4 ? m[3] : 1, filter: cs.backdropFilter || 'none' };
          })()`)
          expect(g.alpha, `${at}: header background alpha ${g.alpha}`).toBe(1)
          expect(g.filter, `${at}: header has a backdrop filter`).toBe("none")
        } finally {
          await tab.close()
        }
      })

      it(`opens a phone menu of plain rows in the right order (${lang} ${theme})`, async () => {
        const tab = await chrome.open(SITE + pathOf(lang, "index"), { width: 390, theme })
        try {
          const m = await tab.ev<{
            rows: { text: string; h: number; bgAlpha: number; icons: number; divider: number; current: boolean; weight: number }[]
            downloadTop: number
            downloadWidth: number
            downloadText: string
            wrapWidth: number
            toolsTop: number
            toolHeights: number[]
            navBottom: number
          }>(`(async () => {
            document.querySelector('.menu-btn').click();
            for (let i = 0; i < 50 && document.querySelector('.mnav').hasAttribute('hidden'); i++) await new Promise((r) => setTimeout(r, 20));
            const a = (c) => { const m = (c.match(/[\\d.]+/g) || []).map(Number); return m.length === 4 ? m[3] : 1; };
            const rows = [...document.querySelectorAll('.mnav nav a')].map((e) => { const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); return { text: e.textContent.trim(), h: r.height, bgAlpha: a(cs.backgroundColor), icons: e.querySelectorAll('.i').length, divider: parseFloat(cs.borderBottomWidth), current: e.getAttribute('aria-current') === 'page', weight: parseInt(cs.fontWeight, 10) }; });
            const dl = document.querySelector('.mnav-download'); const dr = dl.getBoundingClientRect();
            const tools = [...document.querySelectorAll('.mnav-tools > *')].map((e) => e.getBoundingClientRect());
            const navBottom = Math.max(...[...document.querySelectorAll('.mnav nav a')].map((e) => e.getBoundingClientRect().bottom));
            return { rows, downloadTop: dr.top, downloadWidth: dr.width, downloadText: dl.textContent.trim(), wrapWidth: document.querySelector('.mnav .wrap').getBoundingClientRect().width, toolsTop: Math.min(...tools.map((r) => r.top)), toolHeights: tools.map((r) => r.height), navBottom };
          })()`)
          expect(
            m.rows.map((r) => r.text),
            `${at}: phone nav rows`,
          ).toEqual(NAV.map((p) => t.nav[p as keyof typeof t.nav]))
          for (const r of m.rows) {
            expect(r.h, `${at}: row "${r.text}" is ${r.h}px`).toBeGreaterThanOrEqual(52)
            expect(r.icons, `${at}: row "${r.text}" has an icon`).toBe(0)
            expect(r.bgAlpha, `${at}: row "${r.text}" has a filled ground`).toBe(0)
            expect(Math.abs(r.divider - 1), `${at}: row "${r.text}" divider ${r.divider}`).toBeLessThanOrEqual(0.5)
          }
          const current = m.rows.find((r) => r.current)
          expect(current?.text, `${at}: the current page row`).toBe(t.nav.index)
          expect(current!.weight, `${at}: current row weight ${current!.weight}`).toBeGreaterThanOrEqual(600)
          for (const r of m.rows.filter((r) => !r.current)) expect(r.weight, `${at}: row "${r.text}" weight ${r.weight}`).toBeLessThan(600)
          expect(m.downloadTop, `${at}: Download sits above the tools`).toBeGreaterThan(m.navBottom - 1)
          expect(m.downloadTop, `${at}: Download sits above the tools`).toBeLessThan(m.toolsTop)
          expect(m.wrapWidth - m.downloadWidth, `${at}: Download is not full width`).toBeLessThanOrEqual(1)
          // the one filled button carries the same word in the bar and in the menu (the standard: "Download" / "Unduh")
          expect(m.downloadText, `${at}: menu Download text`).toBe(t.download)
          expect(m.toolHeights.length, `${at}: language, theme, GitHub in one row`).toBe(3)
          for (const h of m.toolHeights) expect(h, `${at}: a menu tool is ${h}px`).toBeGreaterThanOrEqual(44)
        } finally {
          await tab.close()
        }
      })
    }
  }
})

describe("the hero card clear of the terminal", () => {
  // Seen (OP131): the floating "Claude Code" card overlapped the isometric terminal. The Indonesian card is taller
  // than the English one, so at top:24 it grew down over the terminal and clipped "$ cops blue check". Form B keeps
  // both cards at top:24 and instead pushes the scene (and grows the stage) down 43px, so a top:24 card of either
  // language ends above the terminal: the card box never meets the terminal box, at 1440 and 1080, light and dark.
  it("never overlaps the terminal box, in either language", async () => {
    await onIndex([1440, 1080], async (tab, at) => {
      const m = await tab.ev<{ card: { top: number; bottom: number; left: number; right: number }; term: { top: number; bottom: number; left: number; right: number } }>(`(() => {
        const r = (sel) => { const b = document.querySelector(sel).getBoundingClientRect(); return { top: b.top, bottom: b.bottom, left: b.left, right: b.right }; };
        return { card: r('.pg-index .f-agent'), term: r('.hero-term') };
      })()`)
      const overlapX = Math.min(m.card.right, m.term.right) - Math.max(m.card.left, m.term.left)
      const overlapY = Math.min(m.card.bottom, m.term.bottom) - Math.max(m.card.top, m.term.top)
      const overlap = overlapX > 0 && overlapY > 0
      expect(overlap, `${at}: card (${Math.round(m.card.bottom)}) overlaps the terminal (top ${Math.round(m.term.top)}) by ${Math.round(overlapX)}x${Math.round(overlapY)}px`).toBe(false)
    })
  })
})

describe("a control below running text (meridian#579)", () => {
  // A chip, badge or button that follows running text stands at least 16px below the text's last line box (the
  // 16px is a minimum, not an exact target: a wider gap stays). These text elements carry no bottom padding, so
  // their getBoundingClientRect bottom is that last line box. The licence button and the agent logos were 12px
  // below their text and are now 16px; the hero buttons (32px) and the compare chips (16px) already complied. The
  // floor is 15px, the 16px minimum within 1px.
  const FLOOR = 15
  const PAIRS: { page: Page; text: string; control: string }[] = [
    { page: "index", text: ".hero .t-lead", control: ".hero .actions" },
    { page: "index", text: ".works", control: ".agent-row" },
    { page: "pricing", text: ".licence .card .t-small", control: ".licence .card .btn" },
    { page: "compare", text: ".limits .t-body", control: ".limits .chips" },
  ]

  it("stands at least 16px below the text, in both themes and languages", async () => {
    for (const lang of LANGS) {
      for (const theme of ["light", "dark"] as const) {
        for (const { page, text, control } of PAIRS) {
          const tab = await chrome.open(SITE + pathOf(lang, page), { width: 1440, theme })
          try {
            const gap = await tab.ev<number | null>(`(() => { const a = document.querySelector('${text}'), b = document.querySelector('${control}'); if (!a || !b) return null; return b.getBoundingClientRect().top - a.getBoundingClientRect().bottom; })()`)
            const at = `${pathOf(lang, page)} ${theme}: ${control} below ${text}`
            expect(gap, `${at}: pair not found`).not.toBeNull()
            expect(gap as number, `${at}: gap ${(gap as number).toFixed(2)} is under the 16px minimum`).toBeGreaterThanOrEqual(FLOOR)
          } finally {
            await tab.close()
          }
        }
      }
    }
  })
})

describe("code in a text or a table never breaks inside a flag", () => {
  // Seen: "cops update -" and "-data" on two lines in the docs table, and "marked --" before "active".
  it("keeps every flag on one line, on every page", async () => {
    let flags = 0
    await onEach([1440, 1024, 390, 320], async (tab, at) => {
      const split = await tab.ev<{ seen: number; bad: string[] }>(`(() => {
        let seen = 0; const bad = [];
        for (const code of document.querySelectorAll('code')) {
          const walk = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
          for (let n = walk.nextNode(); n; n = walk.nextNode()) {
            for (const m of n.data.matchAll(/(?<![^ ])--?[A-Za-z][\\w-]*/g)) {
              const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
              const tops = new Set([...r.getClientRects()].map((b) => Math.round(b.top)));
              if (tops.size) seen++;
              if (tops.size > 1) bad.push(code.textContent);
            }
          }
        }
        return { seen, bad };
      })()`)
      flags += split.seen
      expect(split.bad, at).toEqual([])
    })
    expect(flags).toBeGreaterThan(0)
  })
})

describe("the install command never breaks inside a flag", () => {
  // A hyphen is a break opportunity for the browser, so "--tlsv1.2" was splitting across two lines (chief,
  // 2026-12-27). The command may break only at a space (between tokens) or after a "/" (in the URL), never inside
  // a token. Read the rendered line boxes: every no-break run (.quiet code .nb — a token or a slash-part) keeps all
  // its rects on one line, and the flag "--tlsv1.2" is one unbroken box, at 320/390/430, English and Indonesian,
  // on the hero install line and the closing-call install line.
  for (const lang of LANGS) {
    for (const width of [320, 390, 430]) {
      it(`keeps every flag on one line (${lang} ${width})`, async () => {
        const tab = await chrome.open(SITE + pathOf(lang, "index"), { width, theme: "light" })
        try {
          const m = await tab.ev<{ codes: number; spans: number; worst: string; tls: number; ver: number; over: number }>(`(() => {
            const codes = [...document.querySelectorAll('.quiet code')];
            let spans = 0, worst = '', tls = 0, ver = 0, over = 0;
            for (const code of codes) {
              over = Math.max(over, Math.round(code.scrollWidth - code.clientWidth));
              for (const nb of code.querySelectorAll('.nb')) {
                spans++;
                const lines = nb.getClientRects().length;
                if (lines !== 1 && !worst) worst = JSON.stringify(nb.textContent) + ' on ' + lines + ' lines';
                if (nb.textContent.includes('--tlsv1.2')) tls = Math.max(tls, nb.getClientRects().length);
                if (/v\\d+\\.\\d+\\.\\d+/.test(nb.textContent)) ver = Math.max(ver, nb.getClientRects().length);
              }
            }
            return { codes: codes.length, spans, worst, tls, ver, over };
          })()`)
          expect(m.codes, `${lang} ${width}: the hero and closing install lines`).toBeGreaterThanOrEqual(2)
          expect(m.spans, `${lang} ${width}: no-break runs found`).toBeGreaterThan(0)
          expect(m.tls, `${lang} ${width}: "--tlsv1.2" spans ${m.tls} lines`).toBe(1)
          expect(m.ver, `${lang} ${width}: the version "v1.0.0-rc.8" spans ${m.ver} lines`).toBe(1)
          expect(m.worst, `${lang} ${width}: a no-break run split: ${m.worst}`).toBe("")
          // a nowrap run must not be wider than the box (that would cut the line instead of breaking it)
          expect(m.over, `${lang} ${width}: the command box scrolls ${m.over}px sideways (a run is too wide)`).toBeLessThanOrEqual(1)
        } finally {
          await tab.close()
        }
      })
    }
  }
})
