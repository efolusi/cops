import { DownloadPage } from "@/components/site/pages/download-page"
import { DOWNLOAD } from "@/lib/site/copy/download"
import { pageMetadata } from "@/lib/site/metadata"

export const metadata = pageMetadata("en", "download", DOWNLOAD.en.meta)

export default function Page() {
  return <DownloadPage lang="en" />
}
