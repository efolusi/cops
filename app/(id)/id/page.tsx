import { IndexPage } from "@/components/site/pages/index-page"
import { INDEX } from "@/lib/site/copy/index"
import { pageMetadata } from "@/lib/site/metadata"

export const metadata = pageMetadata("id", "index", INDEX.id.meta)

export default function Page() {
  return <IndexPage lang="id" />
}
