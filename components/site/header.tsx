"use client"

import { useEffect, useRef, useState } from "react"
import { Icon, type IconName } from "@efolusi/meridian/icons/Icon"
import { COPY_STATUS_ID } from "./copy-button"
import { useTheme } from "@/components/shared/theme-provider"
import { BoxMark } from "@/components/shared/brand-mark"
import { REPO_URL } from "@/lib/addresses"
import { COMMON, pathOf, type Common, type Lang, type Page } from "@/lib/site/i18n"

// The four nav links of the one header standard (2026-12-26). Security leaves the nav: it stays linked from the
// Product page (a visible link) and the footer.
const NAV: Page[] = ["index", "pricing", "compare", "docs"]

function Glyph({ name, size = 20 }: { name: string; size?: 16 | 20 }) {
  // The header passes Meridian glyph names; the cast is to Meridian's IconName (every page's render is tested).
  return <Icon name={name as IconName} size={size} strokeWidth={2} className="i" />
}

/**
 * The theme control, right in the first frame and without script (header standard, 2026-12-26). Both states are in
 * the markup: the moon with "Switch to dark theme" (shown on a light page) and the sun with "Switch to light theme"
 * (shown on a dark page). CSS on `data-theme` (the no-flash script sets it before first paint) and, with script off,
 * on `prefers-color-scheme` shows the matching state — no React state drives the icon or name, so there is no
 * light-default that corrects only after hydration. A click still toggles the theme (the CSS then follows). The
 * accessible name is the visible state's `.sr` text; its `.th-tip` is the hover/focus tooltip.
 */
function ThemeControl({ t, onClick, className = "" }: { t: Common; onClick: () => void; className?: string }) {
  return (
    <button className={`icon-btn theme-btn ${className}`.trim()} type="button" onClick={onClick}>
      <span className="th-state th-dark">
        <Glyph name="moon" />
        <span className="sr">{t.toDark}</span>
        <span className="th-tip" aria-hidden="true">
          {t.toDark}
        </span>
      </span>
      <span className="th-state th-light">
        <Glyph name="sun" />
        <span className="sr">{t.toLight}</span>
        <span className="th-tip" aria-hidden="true">
          {t.toLight}
        </span>
      </span>
    </button>
  )
}

/**
 * The header of every page, the one header standard (form A, notes/business/efolusi/meridian/research/
 * 2026-12-26-header-standard.md): the skip link first, the name, the four pages, then the four tools in one order
 * on every page: the other language, the theme switch, GitHub and Download. Below 860 px the pages and the tools
 * move into a menu: a real button that says whether it is open, closed again by Escape, which gives the focus back
 * to the button. Plain anchors, so a click to another page or the other language is a full page load.
 */
export function SiteHeader({ lang, page }: { lang: Lang; page: Page | null }) {
  const t = COMMON[lang]
  const other: Lang = lang === "en" ? "id" : "en"
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const { toggleTheme } = useTheme()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        button.current?.focus()
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open])

  function switchTheme() {
    // no colour transition fires while the theme changes
    const root = document.documentElement
    root.classList.add("no-tr")
    toggleTheme()
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("no-tr")))
  }

  const links = (
    <>
      {NAV.map((p) => (
        <a key={p} href={pathOf(lang, p)} aria-current={p === page ? "page" : undefined}>
          {t.nav[p as keyof typeof t.nav]}
        </a>
      ))}
    </>
  )

  return (
    <header className="site-header nav">
      <div className="wrap">
        <a className="skip" href="#main">
          {t.skip}
        </a>
        <p id={COPY_STATUS_ID} role="status" aria-live="polite" className="sr" />
        <a className="logo" href={pathOf(lang, "index")} aria-label={t.home}>
          <span className="mark">
            <BoxMark size={28} />
          </span>
          Cops
        </a>
        <nav className="nav-links" aria-label={t.nav.label}>
          {links}
        </nav>
        <div className="head-actions">
          <a
            className="lang-btn tip-host hide-s"
            href={pathOf(other, page ?? "index")}
            hrefLang={other}
            lang={other}
            aria-label={t.otherLang.name}
            title={t.otherLang.tip}
            data-tip={t.otherLang.tip}
          >
            <Glyph name="globe" />
            <span className="lang-code" aria-hidden="true">
              {t.otherLang.code}
            </span>
          </a>
          <ThemeControl t={t} onClick={switchTheme} className="hide-s" />
          <a className="icon-btn github-btn tip-host hide-s" href={REPO_URL} aria-label={t.github} title={t.github} data-tip={t.github}>
            <Glyph name="github" />
          </a>
          <a className="btn btn-m btn-primary hide-s" href={pathOf(lang, "download")}>
            <Glyph name="download" />
            {t.download}
          </a>
          <button
            ref={button}
            className="menu-btn"
            type="button"
            aria-label={open ? t.menuClose : t.menuOpen}
            aria-expanded={open}
            aria-controls="mnav"
            onClick={() => setOpen((o) => !o)}
          >
            <Glyph name={open ? "x" : "menu"} />
          </button>
        </div>
      </div>
      <div className="mnav" id="mnav" hidden={!open}>
        <div className="wrap">
          <nav aria-label={t.nav.label}>{links}</nav>
          <a className="btn btn-m btn-primary mnav-download" href={pathOf(lang, "download")}>
            <Glyph name="download" />
            {t.download}
          </a>
          <div className="mnav-tools">
            <a className="lang-btn" href={pathOf(other, page ?? "index")} hrefLang={other} lang={other} aria-label={t.otherLang.name} title={t.otherLang.tip}>
              <Glyph name="globe" />
              <span className="lang-code" aria-hidden="true">
                {t.otherLang.code}
              </span>
            </a>
            <ThemeControl t={t} onClick={switchTheme} />
            <a className="icon-btn github-btn" href={REPO_URL} aria-label={t.github} title={t.github}>
              <Glyph name="github" />
            </a>
          </div>
        </div>
      </div>
    </header>
  )
}
