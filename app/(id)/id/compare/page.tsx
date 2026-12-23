import { ComparePage } from "@/components/site/pages/compare-page"
import { COMPARE } from "@/lib/site/copy/compare"
import { pageMetadata } from "@/lib/site/metadata"

export const metadata = pageMetadata("id", "compare", COMPARE.id.meta)

export default function Page() {
  return <ComparePage lang="id" />
}
