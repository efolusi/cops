"use client"

import { useEffect, useRef, useState } from "react"
import { Icon } from "@efolusi/meridian/icons/Icon"
import { COMMON, type Lang } from "@/lib/site/i18n"

/** The status line in the header that a screen reader hears after a copy (components/site/header.tsx). */
export const COPY_STATUS_ID = "copy-status"

/**
 * Copies one command. A real button: Tab reaches it, Enter and Space press it. The copy glyph swaps to a
 * check for 1.6 s (not colour alone), and the status line in the header says "Copied to the clipboard". When the
 * browser refuses the clipboard, the button shows a cross and the words "Not copied" for 2.4 s, and the status line
 * says what to do. React attaches the handler, so the page's CSP needs no inline handler.
 */
export function CopyButton({ text, lang, size = 16 }: { text: string; lang: Lang; size?: 12 | 16 }) {
  const t = COMMON[lang]
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle")
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function onClick() {
    let ok = true
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      ok = false
    }
    const status = document.getElementById(COPY_STATUS_ID)
    if (status) status.textContent = ok ? t.copiedStatus : t.copyFailed
    setState(ok ? "copied" : "failed")
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState("idle"), ok ? 1600 : 2400)
  }

  return (
    <button
      className="cpy"
      type="button"
      aria-label={state === "copied" ? t.copied : state === "failed" ? t.notCopied : t.copy}
      data-copied={state === "copied" ? "" : undefined}
      data-failed={state === "failed" ? "" : undefined}
      onClick={onClick}
    >
      <span className="idle">
        <Icon name="copy" size={size} strokeWidth={2} className="i" />
      </span>
      <span className="done">
        <Icon name="check" size={size} strokeWidth={2} className="i" />
      </span>
      <span className="fail">
        <Icon name="x" size={size} strokeWidth={2} className="i" />
        {t.notCopied}
      </span>
    </button>
  )
}
