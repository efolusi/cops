"use client"

import { useEffect } from "react"
import { languageCookie } from "@efolusi/meridian/lang"
import type { Lang } from "@/lib/site/i18n"

/**
 * Remembers the language of the page a reader opened, so the picker at `/` sends them back to it: a reader in
 * Indonesia who opened /en gets /en again. The page's own script writes the cookie `lang`, so no answer carries
 * Set-Cookie and a page is the same for everyone (lib/language-redirect.ts). It stands in the two language
 * layouts and not in the 404 of an address without a language, which says nothing about the reader.
 */
export function RememberLanguage({ lang }: { lang: Lang }) {
  useEffect(() => {
    document.cookie = languageCookie(lang)
  }, [lang])
  return null
}
