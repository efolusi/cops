"use client"

import { useEffect } from "react"
import "@/app/globals.css"
import "@/components/features/landing/landing.css"
import { THEME_SCRIPT } from "@/lib/theme"

/**
 * Error boundary of the root layout itself: it must bring its own <html> and <body>, because the
 * layout may be what crashed. It uses the site's two style files, which are plain CSS and load
 * with or without the layout, and the same script that sets the theme; it adds no inline
 * style of its own, because the page's CSP allows styles from its own files only
 * (next.config.mjs). Both languages, since nothing of the request is known here.
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[cops site] root layout error:", error)
  }, [error])

  return (
    <html lang="en" data-page-transition="off" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <div className="kl">
          <main id="main" tabIndex={-1} className="kl-main">
            <section className="kl-notice">
              <h1>Something went wrong</h1>
              <p>An unexpected error occurred. Try again, or reload the page.</p>
              <p lang="id">Terjadi kesalahan yang tidak terduga. Coba lagi, atau muat ulang halaman.</p>
              <div className="kl-hero__ctas">
                <button type="button" onClick={reset} className="kl-btn kl-btn--primary">
                  Try again / Coba lagi
                </button>
              </div>
            </section>
          </main>
        </div>
      </body>
    </html>
  )
}
