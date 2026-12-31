import { STATES } from "@/lib/site/copy/states"
import type { Lang } from "@/lib/site/i18n"

/**
 * Title of the 404 page in each language (app/global-not-found.tsx, app/(id)/id/missing). Used as an absolute
 * title so it reads "Page not found · Cops" instead of going through the layouts' "%s | Cops" template.
 */
export const NOT_FOUND_TITLE: Record<Lang, string> = {
  en: `${STATES.en.notFound.title} · Cops`,
  id: `${STATES.id.notFound.title} · Cops`,
}
