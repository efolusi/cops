import { Fragment, type ReactNode } from "react"
import { CopyButton } from "./copy-button"
import type { Lang } from "@/lib/site/i18n"
import { textOf, type Line } from "@/lib/site/output"

/**
 * True when the command line set out these lines in columns: two spaces or more between words. A sentence or a JSON
 * answer has none.
 */
export const hasColumns = (lines: Line[]) => lines.some((line) => /\S {2,}\S/.test(textOf(line)))
/** The fix under a finding: a sentence, which wraps under its own indent also in a block that scrolls. */
const isSentence = (text: string) => text.startsWith("fix: ")

/**
 * A block of what the command line printed, on the dark code surface (lib/site/output.ts). `label` names it
 * for a screen reader; the bar shows who ran it, a tag such as the exit code, and a copy button for the command.
 * Lines in columns keep them at every width: the block scrolls sideways in its own box, and takes focus so the
 * arrow keys scroll it. Lines without columns wrap, and so does a fix, so nobody scrolls to
 * read a sentence.
 */
export function Term({
  label,
  who,
  tag,
  copy,
  lines,
  lang,
  caret,
  className,
}: {
  label: string
  who: ReactNode
  tag?: string
  copy?: string
  lines: Line[]
  lang: Lang
  caret?: boolean
  className?: string
}) {
  const columns = hasColumns(lines)
  return (
    <div className={["term", className].filter(Boolean).join(" ")}>
      <div className="bar">
        <span className="who">{who}</span>
        {tag ? <span className="tag">{tag}</span> : null}
        {copy ? <CopyButton text={copy} lang={lang} /> : null}
      </div>
      <pre role="group" aria-label={label} className={columns ? "columns" : undefined} tabIndex={columns ? 0 : undefined}>
        {lines.map((line, n) => (
          <Fragment key={n}>
            {n > 0 ? "\n" : null}
            {line.map(([cls, text], k) =>
              cls ? (
                <span key={k} className={isSentence(text) ? `${cls} sentence` : cls}>
                  {text}
                </span>
              ) : (
                <Fragment key={k}>{text}</Fragment>
              ),
            )}
          </Fragment>
        ))}
        {caret ? <span className="caret" aria-hidden="true" /> : null}
      </pre>
    </div>
  )
}
