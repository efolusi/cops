"use client"

import { useEffect, useRef, useState } from "react"

type State = "idle" | "done" | "failed"

/**
 * Copies the commands of a block of output. A real button: Tab reaches it, Enter and Space press
 * it. The result is also spoken: a status region that is on the page from the first render says
 * "Copied" (or why not) when the state changes, because a region that is added together with its
 * text is often not read. No inline handler and no inline style, so the page's CSP is untouched:
 * React attaches the click handler itself.
 */
export function CopyButton({
  text,
  label,
  copy,
  copied,
  failed,
}: {
  text: string
  /** What is copied, in words. It follows the visible word in the accessible name. */
  label: string
  copy: string
  copied: string
  failed: string
}) {
  const [state, setState] = useState<State>("idle")
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  async function onClick() {
    let next: State = "done"
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      next = "failed"
    }
    setState(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState("idle"), 2400)
  }

  return (
    <span className="kl-copy">
      <button type="button" className="kl-copybtn" onClick={onClick} data-state={state}>
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          {state === "done" ? (
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          ) : (
            <>
              <rect x="9" y="9" width="11" height="11" rx="2" />
              <path d="M5 15V6a2 2 0 0 1 2-2h8" />
            </>
          )}
        </svg>
        <span className="kl-copybtn__word">{state === "done" ? copied : copy}</span>
        <span className="kl-sr"> {label}</span>
      </button>
      <span className="kl-sr" role="status" aria-live="polite">
        {state === "done" ? copied : state === "failed" ? failed : ""}
      </span>
      {state === "failed" ? <span className="kl-copyfail">{failed}</span> : null}
    </span>
  )
}
