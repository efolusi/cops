"use client"

import { ErrorPage } from "@/components/site/pages/state-pages"

// Error boundary of the pages of one language; the other language has its own.
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorPage lang="en" error={error} reset={reset} />
}
