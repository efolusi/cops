import { COPY, type Lang } from "../lib/landing/copy"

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

/** Every `cops ...` command the copy of one language shows, as typed, with its place. */
export function commandsIn(lang: Lang): string[] {
  const c = COPY[lang]
  const rows = [...c.checks.rows.flatMap((row) => row.commands), ...c.teams.programCommands]
  const inline = leaves(c)
    .map(([, value]) => value)
    .flatMap((value) => [...value.matchAll(/`((?:COPS_AGENT=1 )?cops [^`]+)`/g)].map((match) => match[1]))
  return [...rows, ...inline]
}
