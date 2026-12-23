import type { ReactNode } from "react"
import "@/app/globals.css"
import { AppProviders } from "@/components/shared/app-providers"
import type { Lang } from "@/lib/site/i18n"
import { THEME_SCRIPT } from "@/lib/theme"

// Fonts (Figtree body, Bricolage Grotesque display, JetBrains Mono) ship as @font-face and CSS tokens from
// @efolusi/meridian, imported by app/globals.css. No next/font.

/**
 * The page entrance plays once on load, only for a person who has not asked for less motion: the class is set
 * before the first paint (app/globals.css, `html.m-enter`).
 */
export const ENTER_SCRIPT = `(function(){try{if(window.matchMedia("(prefers-reduced-motion: no-preference)").matches)document.documentElement.classList.add("m-enter")}catch(e){}})()`

/**
 * The <html> of every page. A root layout is a file, not a request: app/(en) and app/(id) each pass their own
 * language, so the language is part of the prerendered page and nothing has to look at the request to write it.
 * The skip link is the first link of the header (components/site/header.tsx).
 */
export function RootDocument({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    // data-page-transition="off": Meridian's stylesheet fades every page change; this site never did.
    <html lang={lang} data-page-transition="off" suppressHydrationWarning>
      <body suppressHydrationWarning>
        {/* First in <body>, so they run before anything is painted. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT + ";" + ENTER_SCRIPT }} />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  )
}
