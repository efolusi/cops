import { StatesPage } from "@/components/site/pages/states-page"
import { STATES } from "@/lib/site/copy/states"
import { pageMetadata } from "@/lib/site/metadata"

// The board is for the people who build the site: it is not indexed and not in the sitemap.
export const metadata = { ...pageMetadata("id", "states", STATES.id.board.meta), robots: { index: false } }

export default function Page() {
  return <StatesPage lang="id" />
}
