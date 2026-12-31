"use client"

import { useEffect } from "react"
import { I } from "../parts"
import { SitePage } from "../site-page"
import { STATES } from "@/lib/site/copy/states"
import { pathOf, type Lang } from "@/lib/site/i18n"
import "./states.css"

/**
 * The 404, in the language of the address first and in the other one under it: app/global-not-found.tsx for an
 * English address, app/(id)/id/missing for one under /id (lib/not-found-language.ts says how that one is chosen).
 */
export function NotFoundPage({ lang }: { lang: Lang }) {
  const other: Lang = lang === "en" ? "id" : "en"
  const t = STATES[lang].notFound
  const o = STATES[other].notFound
  return (
    <SitePage lang={lang} page={null} className="pg-state">
      <section className="page-hero" aria-labelledby="h1">
        <div className="wrap">
          <div className="state">
            <span className="disc">
              <I name="search" size={24} />
            </span>
            <h1 className="t-display" id="h1">
              {t.title}
            </h1>
            <p className="t-lead">{t.lead}</p>
            <div className="actions">
              <a className="btn btn-primary" href={pathOf(lang, "index")}>
                <I name="house" />
                {t.home}
              </a>
              <a className="btn btn-secondary" href={pathOf(lang, "docs")}>
                <I name="book-open" />
                {t.docs}
              </a>
            </div>
          </div>
          <div className="state" lang={other}>
            <h2 className="t-h2">{o.title}</h2>
            <p className="t-lead">{o.lead}</p>
            <div className="actions">
              <a className="btn btn-secondary" href={pathOf(other, "index")} hrefLang={other}>
                <I name="house" />
                {o.home}
              </a>
            </div>
          </div>
        </div>
      </section>
    </SitePage>
  )
}

/**
 * What a visitor sees when a page of one language throws (app/(en)/error.tsx and app/(id)/error.tsx), with the
 * header and footer of that language. The error goes to the console only: the site sends nothing anywhere.
 */
export function ErrorPage({ lang, error, reset }: { lang: Lang; error: Error & { digest?: string }; reset: () => void }) {
  const t = STATES[lang].error
  useEffect(() => {
    console.error("[cops site] unhandled error:", error)
  }, [error])
  return (
    <SitePage lang={lang} page={null} className="pg-state">
      <section className="page-hero" aria-labelledby="h1">
        <div className="wrap">
          <div className="state">
            <span className="disc red">
              <I name="circle-alert" size={24} />
            </span>
            <h1 className="t-display" id="h1">
              {t.title}
            </h1>
            <p className="t-lead">{t.lead}</p>
            <div className="actions">
              <button type="button" className="btn btn-primary" onClick={reset}>
                <I name="refresh-cw" />
                {t.retry}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => window.location.reload()}>
                {t.reload}
              </button>
            </div>
          </div>
        </div>
      </section>
    </SitePage>
  )
}

