import { DocsPage } from "@/components/site/pages/docs-page"
import { DOCS } from "@/lib/site/copy/docs"
import { pageMetadata } from "@/lib/site/metadata"

export const metadata = pageMetadata("en", "docs", DOCS.en.meta)

export default function Page() {
  return <DocsPage lang="en" />
}
