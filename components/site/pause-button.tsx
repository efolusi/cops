"use client"

import { useState } from "react"
import { Icon } from "@efolusi/meridian/icons/Icon"
import { COMMON, type Lang } from "@/lib/site/i18n"

/**
 * Pauses the motion of the picture it sits in (the nearest [data-motion] above it, or the one it names).
 * The motion stops on its own within 5 s; this is for a person who wants it to stop now. Under reduced
 * motion nothing moves, and the button is not shown (app/globals.css).
 */
export function PauseButton({ lang }: { lang: Lang }) {
  const [paused, setPaused] = useState(false)
  return (
    <button
      className="pause"
      type="button"
      aria-pressed={paused}
      onClick={(e) => {
        const next = !paused
        setPaused(next)
        e.currentTarget.closest("[data-motion-root]")?.classList.toggle("paused", next)
      }}
    >
      <span className="pz">
        <Icon name="pause" size={16} strokeWidth={2} className="i" />
      </span>
      <span className="play">
        <Icon name="play" size={16} strokeWidth={2} className="i" />
      </span>
      {COMMON[lang].pause}
    </button>
  )
}
