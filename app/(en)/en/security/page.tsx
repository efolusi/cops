import { SecurityPage } from "@/components/site/pages/security-page"
import { SECURITY } from "@/lib/site/copy/security"
import { pageMetadata } from "@/lib/site/metadata"

export const metadata = pageMetadata("en", "security", SECURITY.en.meta)

export default function Page() {
  return <SecurityPage lang="en" />
}
