import { NotFoundPage } from "@/components/site/pages/state-pages"
import { NOT_FOUND_TITLE } from "@/lib/seo/not-found"

// What the Worker answers, with status 404, for an address under /id that has no page (lib/not-found-language.ts).
export const metadata = { title: { absolute: NOT_FOUND_TITLE.id }, robots: { index: false } }

export default function Page() {
  return <NotFoundPage lang="id" />
}
