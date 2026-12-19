"use client"

import { useEffect } from "react"

/**
 * Error boundary of the root layout itself: it must bring its own <html> and <body>, because the
 * layout may be what crashed, so it cannot use the site's styles or fonts. Both languages, since
 * nothing of the request is known here. Colours follow the device (the site's own switch may not
 * have run).
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[cops site] root layout error:", error)
  }, [error])

  return (
    <html lang="en">
      <head>
        <style>{`
          body{margin:0;font-family:system-ui,sans-serif;background:#FAF9F6;color:#2C1709}
          @media (prefers-color-scheme: dark){body{background:#191512;color:#F8F4E6}}
          main{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;gap:12px;padding:24px;text-align:center}
          h1{font-size:22px;margin:0}
          p{margin:0;max-width:28rem;line-height:1.6}
          button{min-height:44px;padding:0 20px;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit;font:600 15px system-ui,sans-serif;cursor:pointer}
        `}</style>
      </head>
      <body>
        <main>
          <h1>Something went wrong</h1>
          <p>An unexpected error occurred. Try again, or reload the page.</p>
          <p lang="id">Terjadi kesalahan yang tidak terduga. Coba lagi, atau muat ulang halaman.</p>
          <button type="button" onClick={reset}>
            Try again / Coba lagi
          </button>
        </main>
      </body>
    </html>
  )
}
