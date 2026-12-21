/**
 * First focusable element on every page: one Tab and Enter moves a keyboard
 * user past the header and navigation into the page content.
 *
 * Same contract as Meridian's SkipLink. The page uses none of Meridian's
 * components yet; the rebuild of the page from Meridian's parts swaps it for
 * the Meridian component.
 *
 * The target is `<main id="main" tabIndex={-1}>` on every surface. Without
 * tabIndex={-1} Safari and Firefox scroll to the landmark but leave focus in the
 * header, so the next Tab walks back into the navigation the user skipped.
 *
 * Clipped, not display:none (see .kl-skip in app/globals.css): a hidden skip
 * link that leaves the focus order is worse than none.
 */
export const MAIN_CONTENT_ID = "main"

export function SkipLink({ children = "Skip to content" }: { children?: React.ReactNode }) {
  return (
    <a href={`#${MAIN_CONTENT_ID}`} className="kl-skip">
      {children}
    </a>
  )
}
