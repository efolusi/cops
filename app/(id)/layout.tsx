import type { ReactNode } from "react"
import { RememberLanguage } from "@/components/shared/remember-language"
import { RootDocument } from "@/components/shared/root-document"
import { siteMetadata, siteViewport } from "@/lib/site/metadata"

// Root layout of the Indonesian pages: /id and every address under it.
export const metadata = siteMetadata("id")
export const viewport = siteViewport

export default function IndonesianLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <RootDocument lang="id">
      <RememberLanguage lang="id" />
      {children}
    </RootDocument>
  )
}
