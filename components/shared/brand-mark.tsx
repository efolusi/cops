/**
 * The cops mark: a shield with a command prompt (`>_`) cut out of it. One colour,
 * 64 x 64, drawn in the family of the other product marks of efolusi/efolusi
 * (public/<product>.svg). The same path is in app/icon.svg and in the social
 * card (lib/landing/og-card.tsx); test/brand-mark.test.ts keeps the three equal.
 *
 * The mark has no file in efolusi/efolusi yet. Until it is added there, this is
 * the only copy of it.
 *
 * Inked in var(--logo-mark), which follows the theme (app/globals.css).
 * Decorative: the wordmark text next to it carries the name, so it is aria-hidden.
 * Its size is the width and height of the svg: no style attribute, because the page's CSP
 * allows styles from its own files only (style-src 'self', next.config.mjs).
 */
export const MARK_VIEWBOX = "0 0 64 64"
export const MARK_PATH =
  "M32 5.5L51.5 12.2Q53 12.7 53 14.3V30.5C53 43.5 44.7 53 33.2 57.9Q32 58.4 30.8 57.9C19.3 53 11 43.5 11 30.5V14.3Q11 12.7 12.5 12.2ZM23.2 23.6L25.6 21.2L36.6 32.2L25.6 43.2L23.2 40.8L31.8 32.2ZM38.2 38.5H45.8A1.2 1.2 0 0 1 47 39.7V40.9A1.2 1.2 0 0 1 45.8 42.1H38.2A1.2 1.2 0 0 1 37 40.9V39.7A1.2 1.2 0 0 1 38.2 38.5Z"

export function BrandMark({ size = 24 }: { size?: number }) {
  return (
    <span aria-hidden="true" className="kl-mark">
      <svg viewBox={MARK_VIEWBOX} width={size} height={size} fill="currentColor" focusable="false">
        <path d={MARK_PATH} fillRule="evenodd" clipRule="evenodd" />
      </svg>
    </span>
  )
}
