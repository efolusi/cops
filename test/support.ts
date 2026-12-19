import { COPY, type Lang } from "../lib/landing/copy"
import { TERMINALS } from "../lib/landing/output"

/** Every string leaf of an object, with its path (`hero.sub`, `checks.rows.0.title`). */
export function leaves(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]]
  if (Array.isArray(value)) return value.flatMap((item, index) => leaves(item, path ? `${path}.${index}` : String(index)))
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, item]) => leaves(item, path ? `${path}.${key}` : key))
  }
  return []
}

/** The shape of a copy object: its paths, in order, without the text. */
export function shape(lang: Lang): string[] {
  return leaves(COPY[lang]).map(([path]) => path)
}

/**
 * Every `cops ...` command the page shows, as typed: the commands of the blocks of output (the
 * same in both languages) and the commands in `backticks` in the copy of one language. The build
 * commands are not cops commands (a clone, a make) and are tested apart.
 */
export function commandsIn(lang: Lang): string[] {
  const typed = TERMINALS.filter((terminal) => terminal.id !== "build").flatMap((terminal) => [...terminal.commands])
  const inline = leaves(COPY[lang])
    .map(([, value]) => value)
    .flatMap((value) => [...value.matchAll(/`((?:COPS_AGENT=1 )?cops [^`]+)`/g)].map((match) => match[1]))
  return [...typed, ...inline]
}
