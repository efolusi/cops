"use client"

import { useEffect } from "react"
import "@/app/globals.css"
import "@/components/site/pages/states.css"
import { STATES } from "@/lib/site/copy/states"
import { THEME_SCRIPT } from "@/lib/theme"

/**
 * Error boundary of the root layout itself: it must bring its own <html> and <body>, because the layout may be
 * what crashed, so it has no header or footer. It uses the site's own style files and the same script that sets
 * the theme; it adds no inline style, because the page's CSP allows styles from its own files only
 * (next.config.mjs). Both languages, since nothing of the request is known here.
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[cops site] root layout error:", error)
  }, [error])
  const en = STATES.en.error
  const id = STATES.id.error
  return (
    <html lang="en" data-page-transition="off" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <main id="main" tabIndex={-1} className="pg-state">
          <section className="page-hero">
            <div className="wrap">
              <div className="state">
                <h1 className="t-display">{en.title}</h1>
                <p className="t-lead">{en.lead}</p>
              </div>
              <div className="state" lang="id">
                <h2 className="t-h2">{id.title}</h2>
                <p className="t-lead">{id.lead}</p>
                <div className="actions">
                  <button type="button" onClick={reset} className="btn btn-primary">
                    {en.retry} / {id.retry}
                  </button>
                </div>
              </div>
            </div>
          </section>
        </main>
      </body>
    </html>
  )
}
