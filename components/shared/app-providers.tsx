"use client"

import type { ReactNode } from "react"
import { IconNames } from "@efolusi/meridian/icons/IconNames"
import { ThemeProvider } from "@/components/shared/theme-provider"

// <IconNames> brings every Meridian glyph into the page by name, which is what importing the Icon did for every
// page before Meridian 2.18.0. The site passes icon names (not imported glyphs), so it needs this once around the
// app. Brand logos and the four glyphs Meridian lacks are drawn by the site itself (components/site/parts.tsx).
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <IconNames>
      <ThemeProvider>{children}</ThemeProvider>
    </IconNames>
  )
}
