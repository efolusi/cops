import { Fragment, type ReactNode } from "react"

/**
 * Code whose flags stay on one line: a browser may break after a hyphen, which left "--" or "-" alone at the end of
 * a line. Flags are short, so a run that never breaks does not overflow its box.
 */
export function wholeFlags(code: string): ReactNode {
  const parts = code.split(/((?<![^ ])--?[A-Za-z][\w-]*)/g)
  if (parts.length === 1) return code
  return parts.map((p, k) => (k % 2 ? <span key={k} className="nb">{p}</span> : p))
}

/**
 * Text of the copy files: `backticks` render as inline code and **double stars** as strong. Nothing else is
 * read, so a string never becomes markup by accident.
 */
export function rich(text: string): ReactNode {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g)
  if (parts.length === 1) return text
  return parts.map((p, k) => {
    if (p.startsWith("`") && p.endsWith("`") && p.length > 1) return <code key={k}>{wholeFlags(p.slice(1, -1))}</code>
    if (p.startsWith("**") && p.endsWith("**") && p.length > 3) return <strong key={k}>{p.slice(2, -2)}</strong>
    return <Fragment key={k}>{p}</Fragment>
  })
}

export function R({ t }: { t: string }) {
  return <>{rich(t)}</>
}
