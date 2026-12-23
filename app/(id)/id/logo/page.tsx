import { LogoPage } from "@/components/site/pages/logo-page"
import { LOGO } from "@/lib/site/copy/logo"
import { pageMetadata } from "@/lib/site/metadata"

export const metadata = pageMetadata("id", "logo", LOGO.id.meta)

export default function Page() {
  return <LogoPage lang="id" />
}
