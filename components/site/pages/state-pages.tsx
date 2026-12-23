"use client"

import { useEffect } from "react"
import { I } from "../parts"
import { SitePage } from "../site-page"
import { STATES } from "@/lib/site/copy/states"
import { pathOf, type Lang } from "@/lib/site/i18n"
import "./states.css"

/**
 * The 404 (app/global-not-found.tsx). A path that matches no route has no language to take from the request,
 * so the page says it in both: English first (the document's own language), Indonesian second, marked lang="id".
 */
export function NotFoundPage() {
  const en = STATES.en.notFound
  const id = STATES.id.notFound
  return (
    <SitePage lang="en" page={null} className="pg-state">
      <section className="page-hero" aria-labelledby="h1">
        <div className="wrap">
          <div className="state">
            <span className="disc">
              <I name="search" size={24} />
            </span>
            <h1 className="t-display" id="h1">
              {en.title}
            </h1>
            <p className="t-lead">{en.lead}</p>
            <div className="actions">
              <a className="btn btn-primary" href={pathOf("en", "index")}>
                <I name="house" />
                {en.home}
              </a>
              <a className="btn btn-secondary" href={pathOf("en", "docs")}>
                <I name="book-open" />
                {en.docs}
              </a>
            </div>
          </div>
          <div className="state" lang="id">
            <h2 className="t-h2">{id.title}</h2>
            <p className="t-lead">{id.lead}</p>
            <div className="actions">
              <a className="btn btn-secondary" href={pathOf("id", "index")} hrefLang="id">
                <I name="house" />
                {id.home}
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

