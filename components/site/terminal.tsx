import { Fragment, type ReactNode } from "react"
import { CopyButton } from "./copy-button"
import type { Lang } from "@/lib/site/i18n"
import type { Line } from "@/lib/site/output"

/**
 * A block of what the command line printed, on the dark code surface (lib/site/output.ts). `label` names it
 * for a screen reader; the bar shows who ran it, a tag such as the exit code, and a copy button for the command.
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
  return (
    <div className={["term", className].filter(Boolean).join(" ")} role="group" aria-label={label}>
      <div className="bar">
        <span className="who">{who}</span>
        {tag ? <span className="tag">{tag}</span> : null}
        {copy ? <CopyButton text={copy} lang={lang} /> : null}
      </div>
      <pre>
        {lines.map((line, n) => (
          <Fragment key={n}>
            {n > 0 ? "\n" : null}
            {line.map(([cls, text], k) =>
              cls ? (
                <span key={k} className={cls}>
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
