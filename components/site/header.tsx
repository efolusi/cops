"use client"

import { useEffect, useRef, useState } from "react"
import { Icon, type IconName } from "@efolusi/meridian/icons/Icon"
import { COPY_STATUS_ID } from "./copy-button"
import { useTheme } from "@/components/shared/theme-provider"
import { BoxMark } from "@/components/shared/brand-mark"
import { REPO_URL } from "@/lib/addresses"
import { COMMON, pathOf, type Lang, type Page } from "@/lib/site/i18n"

const NAV: Page[] = ["index", "pricing", "compare", "security", "docs"]

function Glyph({ name, size = 16 }: { name: string; size?: 16 | 20 }) {
  // The header passes Meridian glyph names; the cast is to Meridian's IconName (every page's render is tested).
  return <Icon name={name as IconName} size={size} strokeWidth={2} className="i" />
}

/**
 * The header of every page: the skip link first, the name, the five pages, then the actions in one order on
 * every page: the other language, the theme switch, GitHub and Download. On a phone the pages and the actions
 * move into a menu: a real button that says whether it is open, closed again by Escape, which gives the focus
 * back to the button. Plain anchors, so a click to another page or the other language is a full page load.
 */
export function SiteHeader({ lang, page }: { lang: Lang; page: Page | null }) {
  const t = COMMON[lang]
  const other: Lang = lang === "en" ? "id" : "en"
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const { theme, toggleTheme } = useTheme()
  const dark = theme === "dark"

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
          <a className="lang-btn hide-s" href={pathOf(other, page ?? "index")} hrefLang={other} lang={other} aria-label={t.otherLang.label}>
            <Glyph name="globe" />
            <span className="lang-code" aria-hidden="true">{t.otherLang.code}</span>
          </a>
          <button className="icon-btn theme-btn hide-s" type="button" aria-label={t.toDark} aria-pressed={dark} onClick={switchTheme}>
            <span className="sun">
              <Glyph name="sun" />
            </span>
            <span className="moon">
              <Glyph name="moon" />
            </span>
          </button>
          <a className="icon-btn github-btn tip-host hide-s" href={REPO_URL} aria-label={t.source} title={t.source} data-tip={t.source}>
            <Glyph name="github" />
          </a>
          <a className="btn btn-m btn-primary hide-s" href={pathOf(lang, "download")}>
            <Glyph name="download" />
            {t.download}
          </a>
          <button ref={button} className="menu-btn" type="button" aria-label={t.menu} aria-expanded={open} aria-controls="mnav" onClick={() => setOpen((o) => !o)}>
            <Glyph name={open ? "x" : "menu"} size={20} />
          </button>
        </div>
      </div>
      <div className="mnav" id="mnav" hidden={!open}>
        <div className="wrap">
          <nav aria-label={t.nav.label}>{links}</nav>
          <div className="mnav-actions">
            <a className="btn btn-secondary" href={pathOf(other, page ?? "index")} hrefLang={other} lang={other}>
              <Glyph name="globe" />
              {t.otherLang.label}
            </a>
            <button className="btn btn-secondary" type="button" onClick={switchTheme}>
              <Glyph name={dark ? "sun" : "moon"} />
              {dark ? t.toLight : t.toDark}
            </button>
            <a className="btn btn-secondary" href={REPO_URL}>
              <Glyph name="github" />
              {t.source}
            </a>
            <a className="btn btn-primary" href={pathOf(lang, "download")}>
              <Glyph name="download" />
              {t.downloadCops}
            </a>
          </div>
        </div>
      </div>
    </header>
  )
}
