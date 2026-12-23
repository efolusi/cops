"use client"

import { useEffect } from "react"

/**
 * Replays a picture's motion when the visitor points at it, focuses it, or scrolls it back into view. Each
 * picture ([data-motion]) plays once on load and comes to rest within 5 s on its finished frame from the
 * stylesheet alone (app/globals.css); this re-triggers that same motion so there is no need for a pause button.
 * Under prefers-reduced-motion nothing is replayed: the pictures keep their finished frame.
 */
export function MotionReplay() {
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return
    const figures = Array.from(document.querySelectorAll<HTMLElement>("[data-motion]"))
    if (!figures.length) return

    // Restart the figure's animated parts: clear the animation, force a reflow, then let the stylesheet's rule
    // apply again from the first frame.
    const play = (figure: HTMLElement) => {
      for (const part of figure.querySelectorAll<HTMLElement>(".scan-beam, .probe, .flag")) {
        part.style.animation = "none"
        void part.getBoundingClientRect()
        part.style.animation = ""
      }
    }

    // Pictures already on screen at load are left to the stylesheet's own play, so the entrance is not cut short.
    const onScreen = new WeakSet<Element>()
    for (const figure of figures) {
      const r = figure.getBoundingClientRect()
      if (r.top < window.innerHeight && r.bottom > 0) onScreen.add(figure)
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const figure = entry.target as HTMLElement
          if (entry.isIntersecting) {
            if (!onScreen.has(figure)) {
              onScreen.add(figure)
              play(figure)
            }
          } else {
            onScreen.delete(figure)
          }
        }
      },
      { threshold: 0.35 },
    )

    const onPoint = (e: Event) => play(e.currentTarget as HTMLElement)
    for (const figure of figures) {
      io.observe(figure)
      figure.addEventListener("pointerenter", onPoint)
      figure.addEventListener("focusin", onPoint)
    }

    // Mark the controller ready so a test knows the listeners are attached before it dispatches an event.
    document.documentElement.dataset.motionReplay = "ready"

    return () => {
      delete document.documentElement.dataset.motionReplay
      io.disconnect()
      for (const figure of figures) {
        figure.removeEventListener("pointerenter", onPoint)
        figure.removeEventListener("focusin", onPoint)
      }
    }
  }, [])

  return null
}
