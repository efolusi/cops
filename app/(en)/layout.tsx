import type { ReactNode } from "react"
import { RememberLanguage } from "@/components/shared/remember-language"
import { RootDocument } from "@/components/shared/root-document"
import { siteMetadata, siteViewport } from "@/lib/site/metadata"

// Root layout of the English pages: /en and every address under it.
export const metadata = siteMetadata("en")
export const viewport = siteViewport

export default function EnglishLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <RootDocument lang="en">
      <RememberLanguage lang="en" />
      {children}
    </RootDocument>
  )
}
