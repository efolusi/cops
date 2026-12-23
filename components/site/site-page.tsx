import type { ReactNode } from "react"
import { SiteFooter } from "./footer"
import { SiteHeader } from "./header"
import { MotionReplay } from "./motion-replay"
import { JsonLd } from "@/lib/seo/structured-data"
import type { Lang, Page } from "@/lib/site/i18n"

/** Header, the page's main content and the footer. `page` marks the current item of the navigation. */
export function SitePage({ lang, page, className, children }: { lang: Lang; page: Page | null; className: string; children: ReactNode }) {
  return (
    <>
      <JsonLd lang={lang} page={page} />
      <SiteHeader lang={lang} page={page} />
      <main id="main" tabIndex={-1} className={className}>
        {children}
      </main>
      <SiteFooter lang={lang} page={page} />
      <MotionReplay />
    </>
  )
}
