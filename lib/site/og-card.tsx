import { ImageResponse } from "next/og"
import { INDEX } from "./copy/index"
import type { Lang } from "./i18n"
import { OG_SIZE } from "./og"
import { BLUE_CHECK, CUT, textOf } from "./output"
import { BOX_BG, BOX_FG, BOX_MARK_PATH, BOX_PATH, MARK_VIEWBOX } from "@/components/shared/brand-mark"

/**
 * The social card of one language, 1200 x 630: the mark and the name, the headline of the home page, and the
 * first lines of the real check the page shows (lib/site/output.ts). It is a picture, drawn at build time;
 * its colours are the values of Meridian's tokens, written out because the picture has no stylesheet.
 */
const PAGE = "#FCFBF9" // --surface-page
const STAGE = "#EEF4FB" // --stage
const INK = "#2C1709" // --brand-950
const TEXT = "#1E1A14" // --text-primary
const TEXT_2 = "#5A5042" // --text-secondary
const CODE = "#14110B" // --surface-code
const CODE_INK = "#E8E3D9" // --text-code
const CODE_MUTED = "#B4AB97" // --sand-400
const FAIL = "#F49B93" // --danger-on-dark
const HIGH = "#F2C078" // --warning-on-dark

/**
 * The card's terminal: the check of the shop as the home page shows it (lib/site/output.ts), its verdict and the
 * kind of its first three findings, then the exit code. test/cli-contract.test.ts compares each with the release.
 */
const findings = BLUE_CHECK.filter((l) => ["crit", "high"].includes(l[0]?.[0] ?? "")).slice(0, 3)
export const OG_LINES: string[] = [
  "$ " + textOf(BLUE_CHECK[0]),
  "blue team: FAILED",
  ...findings.map((l) => {
    const [sev, rest] = [l[0][1], l[1][1].trim().split(/\s+/)[0]]
    return `${sev}${" ".repeat(Math.max(1, 10 - sev.length))}${rest}`
  }),
  CUT,
  textOf(BLUE_CHECK.at(-1)!),
]
const INK_OF = (line: string) => (line.startsWith("$") ? "#FFFFFF" : line.startsWith("high") ? HIGH : line === CUT ? CODE_MUTED : FAIL)

export function OgCard({ lang }: { lang: Lang }) {
  const t = INDEX[lang]
  const line = (color: string, text: string, weight = 400) => <div style={{ display: "flex", color, fontWeight: weight }}>{text}</div>
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", background: `linear-gradient(135deg, ${PAGE} 40%, ${STAGE})`, padding: 72, gap: 56 }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 600 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, color: INK }}>
          <svg viewBox={MARK_VIEWBOX} width={72} height={72}>
            <path d={BOX_PATH} fill={BOX_BG} />
            <path d={BOX_MARK_PATH} fill={BOX_FG} fillRule="evenodd" clipRule="evenodd" />
          </svg>
          <div style={{ fontSize: 64, fontWeight: 700, letterSpacing: -2, color: TEXT }}>Cops</div>
        </div>
        <div style={{ display: "flex", fontSize: 54, fontWeight: 700, lineHeight: 1.08, letterSpacing: -1.5, color: TEXT }}>{t.meta.card}</div>
        <div style={{ display: "flex", fontSize: 26, color: TEXT_2 }}>{t.hero.facts[1]}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, background: CODE, borderRadius: 20, padding: "32px 32px", fontSize: 22, color: CODE_INK, fontFamily: "monospace" }}>
          {OG_LINES.map((l, k) => (
            <div key={k} style={{ display: "flex" }}>
              {line(INK_OF(l), l, k < 2 || k === OG_LINES.length - 1 ? 700 : 400)}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function ogCardResponse(lang: Lang) {
  return new ImageResponse(<OgCard lang={lang} />, { ...OG_SIZE })
}
