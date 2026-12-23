import { DocsPage } from "@/components/site/pages/docs-page"
import { DOCS } from "@/lib/site/copy/docs"
import { pageMetadata } from "@/lib/site/metadata"

export const metadata = pageMetadata("id", "docs", DOCS.id.meta)

export default function Page() {
  return <DocsPage lang="id" />
}
