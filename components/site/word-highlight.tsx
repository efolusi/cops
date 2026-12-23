"use client"

import { useEffect, useRef } from "react"

/**
 * The one authored moment of the home page: the statement's words turn from half ink to ink, word by word, as
 * it crosses the middle of the screen, and run back when the page scrolls up; the **strong** word turns to the
 * scan blue. Under reduced motion, and without script, every word is in ink from the start. The words are
 * spans of one paragraph with their spaces, so a screen reader reads one sentence.
 */
export function WordHighlight({ sentence, className }: { sentence: string; className?: string }) {
  const words = wordsOf(sentence)
  const ref = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const p = ref.current
    if (!p) return
    if (!matchMedia("(prefers-reduced-motion: no-preference)").matches) return
    const spans = [...p.querySelectorAll<HTMLElement>(".mo-w")]
    p.classList.add("mo-live")
    let n = -1
    let frame = 0
    const update = () => {
      frame = 0
      const r = p.getBoundingClientRect()
      const vh = innerHeight
      const start = vh * 0.85
      const end = vh * 0.45
      const t = Math.min(1, Math.max(0, (start - r.top) / Math.max(1, start - end + r.height)))
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2
      const k = atEnd ? spans.length : Math.round(t * spans.length)
      if (k === n) return
      n = k
      spans.forEach((w, i) => w.classList.toggle("is-on", i < k))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    addEventListener("scroll", onScroll, { passive: true })
    addEventListener("resize", onScroll)
    return () => {
      removeEventListener("scroll", onScroll)
      removeEventListener("resize", onScroll)
      if (frame) cancelAnimationFrame(frame)
      p.classList.remove("mo-live")
    }
  }, [])

  return (
    <p ref={ref} className={["mo-wh__text", className].filter(Boolean).join(" ")}>
      {words.map((w, i) => {
        const word = <span className="mo-w">{w.text}</span>
        return (
          <span key={i}>
            {i > 0 ? " " : null}
            {w.strong ? <strong>{word}</strong> : word}
            {w.tail ?? null}
          </span>
        )
      })}
    </p>
  )
}

/** Splits a sentence of the copy into words; **a word** is the strong one. */
type Word = { text: string; strong?: boolean; tail?: string }
function wordsOf(sentence: string): Word[] {
  const out: Word[] = []
  for (const part of sentence.split(/(\*\*[^*]+\*\*)/g)) {
    if (!part) continue
    const strong = part.startsWith("**")
    const body = strong ? part.slice(2, -2) : part
    for (const w of body.split(/\s+/).filter(Boolean)) {
      // punctuation right after a word belongs to it, outside its colour
      if (/^[.,;:!?]+$/.test(w) && out.length && !/^\s/.test(part)) out[out.length - 1].tail = w
      else out.push(strong ? { text: w, strong } : { text: w })
    }
  }
  return out
}
