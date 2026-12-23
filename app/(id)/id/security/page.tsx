import { SecurityPage } from "@/components/site/pages/security-page"
import { SECURITY } from "@/lib/site/copy/security"
import { pageMetadata } from "@/lib/site/metadata"

export const metadata = pageMetadata("id", "security", SECURITY.id.meta)

export default function Page() {
  return <SecurityPage lang="id" />
}
