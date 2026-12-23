import type { ReactNode } from "react"
import { Scene } from "./scene"
import type { SceneName } from "@/lib/site/art"
import type { Lang } from "@/lib/site/i18n"

/** The hero of an inner page: the title and its lead on seven columns, the page's picture on five; it enters once. */
export function PageHero({ title, lead, scene, words, lang, children }: { title: string; lead: ReactNode; scene: SceneName; words?: string[]; lang: Lang; children?: ReactNode }) {
  return (
    <section className="page-hero" data-enter="" aria-labelledby="h1">
      <div className="wrap ph-grid">
        <div className="ph-copy">
          <h1 className="t-display enter" id="h1">
            {title}
          </h1>
          <p className="t-lead enter">{lead}</p>
          {children}
        </div>
        <div className="ph-pic">
          <Scene name={scene} lang={lang} className="ph-art" words={words} />
        </div>
      </div>
    </section>
  )
}
