import { scene, type SceneName } from "@/lib/site/art"
import type { Lang } from "@/lib/site/i18n"

/**
 * One isometric picture (lib/site/art.ts), drawn at build time. `words` are the labels that carry its meaning,
 * set again as text under the picture on a phone, where the picture is too small to read them (S2); they are
 * hidden from a screen reader, which hears the picture's own sentence.
 */
export function Scene({ name, lang, className, words }: { name: SceneName; lang: Lang; className?: string; words?: string[] }) {
  return (
    <>
      <div className={className} data-motion="" dangerouslySetInnerHTML={{ __html: scene(name, lang) }} />
      {words && words.length ? (
        <ul className="art-words" aria-hidden="true">
          {words.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      ) : null}
    </>
  )
}
