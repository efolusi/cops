/**
 * The cops mark: a police cap with a star, drawn in the family of the other product marks of
 * efolusi/efolusi (brand/logos/cops.svg and cops-box-*.svg). The bytes are copied from there, never
 * redrawn here.
 *
 * Two forms, as the brand rule says (search-json-ld-note.md, and the sites' use):
 * - The no-box mark (MARK_PATH): one colour, the brand blue (.cops-mark: #1F5FA8 light, #6FA8E6 dark, the
 *   --cops-box-bg token), for the footer, the docs and the logo sheet. Four closed shapes: the cap outline,
 *   the brim band, the star and the strap band.
 * - The box mark (BOX_PATH + BOX_MARK_PATH): the rounded blue container with the cap cut out of it, for the
 *   header, the browser tab (public/icon.svg) and the social card (lib/site/og-card.tsx). Two colours that
 *   follow the theme: the scan blue box with a cream cap on a light device, a lighter blue box with a cocoa
 *   cap on a dark device.
 *
 * test/brand-mark.test.ts keeps the component, the favicon and the social card the same shape.
 */
export const MARK_VIEWBOX = "0 0 64 64"

/** The no-box mark (brand/logos/cops.svg): one colour, inked by the text colour of its box. */
export const MARK_PATH =
  "M32 6L51.5 12.2Q53 12.7 53 14.3V30.5C53 43.5 44.7 53 33.2 57.9Q32 58.4 30.8 57.9C19.3 53 11 43.5 11 30.5V14.3Q11 12.7 12.5 12.2ZM32 15.5C37 15.5 40.5 18.8 46.4 20.2Q48.8 21 47.8 23.3L44.3 29.6V31.2Q44.3 32.3 43.2 32.7C36.4 34.9 27.6 34.9 20.8 32.7Q19.7 32.3 19.7 31.2V29.6L16.2 23.3Q15.2 21 17.6 20.2C23.5 18.8 27 15.5 32 15.5ZM32 19.8L33.48 23.36L37.33 23.67L34.4 26.18L35.29 29.93L32 27.92L28.71 29.93L29.6 26.18L26.67 23.67L30.52 23.36ZM20.3 35.7C27.6 38 36.4 38 43.7 35.7Q45.4 35.3 44.9 37C43.4 41.2 38 43.9 32 43.9C26 43.9 20.6 41.2 19.1 37Q18.6 35.3 20.3 35.7Z"

/** The rounded container of the box mark (brand/logos/cops-box-light.svg, first path). */
export const BOX_PATH =
  "M15.36 0H48.64C57.12 0 64 6.88 64 15.36V48.64C64 57.12 57.12 64 48.64 64H15.36C6.88 64 0 57.12 0 48.64V15.36C0 6.88 6.88 0 15.36 0Z"

/** The cap cut out of the box (brand/logos/cops-box-light.svg, second path): inset to sit inside the container. */
export const BOX_MARK_PATH =
  "M32 11.72L47.21 16.56Q48.38 16.95 48.38 18.19V30.83C48.38 40.97 41.91 48.38 32.94 52.2Q32 52.59 31.06 52.2C22.09 48.38 15.62 40.97 15.62 30.83V18.19Q15.62 16.95 16.79 16.56ZM32 19.13C35.9 19.13 38.63 21.7 43.23 22.8Q45.1 23.42 44.32 25.21L41.59 30.13V31.38Q41.59 32.23 40.74 32.55C35.43 34.26 28.57 34.26 23.26 32.55Q22.41 32.23 22.41 31.38V30.13L19.68 25.21Q18.9 23.42 20.77 22.8C25.37 21.7 28.1 19.13 32 19.13ZM32 22.48L33.15 25.26L36.16 25.5L33.87 27.46L34.57 30.39L32 28.82L29.43 30.39L30.13 27.46L27.84 25.5L30.85 25.26ZM22.87 34.89C28.57 36.68 35.43 36.68 41.13 34.89Q42.45 34.57 42.06 35.9C40.89 39.18 36.68 41.28 32 41.28C27.32 41.28 23.11 39.18 21.94 35.9Q21.55 34.57 22.87 34.89Z"

/** The box colours, written out so the header mark matches public/icon.svg byte for byte in each theme. */
export const BOX_BG = "#1F5FA8"
export const BOX_FG = "#FCFBF9"
export const BOX_BG_DARK = "#6FA8E6"
export const BOX_FG_DARK = "#14202C"

/**
 * The no-box mark, one colour: the brand blue through the class .cops-mark (theme-aware, app/globals.css),
 * so it keeps to the CSP (style-src 'self', next.config.mjs). Decorative: the wordmark text next to it
 * carries the name, so it is aria-hidden. Its size is the width and height of the svg.
 */
export function BrandMark({ size = 24 }: { size?: number }) {
  return (
    <span aria-hidden="true" className="kl-mark">
      <svg viewBox={MARK_VIEWBOX} width={size} height={size} focusable="false">
        <path className="cops-mark" d={MARK_PATH} fillRule="evenodd" clipRule="evenodd" />
      </svg>
    </span>
  )
}

/**
 * The box mark, two colours that follow the theme through classes in app/globals.css (.cops-box, .cops-fg):
 * no inline style, so it keeps to the CSP. Decorative, named by the word next to it.
 */
export function BoxMark({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox={MARK_VIEWBOX} width={size} height={size} aria-hidden="true" focusable="false">
      <path className="cops-box" d={BOX_PATH} />
      <path className="cops-fg" fillRule="evenodd" clipRule="evenodd" d={BOX_MARK_PATH} />
    </svg>
  )
}
