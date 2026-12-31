import { COPS_VERSION } from "./site/version"

/**
 * Every address of cops that a visitor can see or follow. Other files read from here; none spells a host out.
 * test/addresses.test.ts keeps every link of the pages on a host that answers.
 */
export const SITE_HOST = "cops.efolusi.com"
/** The site's own origin, for canonical @ids in the structured data (never the preview host). */
export const SITE_ORIGIN = `https://${SITE_HOST}`

/** The company origin and the shared structured-data @ids every Efolusi site points to (search-json-ld-note.md). */
export const EFOLUSI_ORIGIN = "https://efolusi.com"
export const ORG_ID = `${EFOLUSI_ORIGIN}/#organization`
export const HOLDER_ID = `${EFOLUSI_ORIGIN}/#holder`

/** Where the command line lives. */
export const REPO_URL = "https://github.com/sgnd/cops"
export const SECURITY_URL = `${REPO_URL}/blob/main/SECURITY.md`
/** The free-software licence of the command line (AGPL-3.0), for the structured data. */
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`
export const RELEASES_URL = `${REPO_URL}/releases`
/** The release the pages describe (COPS_VERSION), and one of its files, as the release workflow names them. */
export const RELEASE_URL = `${RELEASES_URL}/tag/${COPS_VERSION}`
export const releaseFile = (file: string) => `${RELEASES_URL}/download/${COPS_VERSION}/${file}`
export const PLAN_URL = `${REPO_URL}/blob/main/docs/plan.md`
export const COMMERCIAL_LICENSE_URL = `${REPO_URL}/blob/main/COMMERCIAL_LICENSE.md`
/** The README at the release the pages install (COPS_VERSION), whole or at one heading by the anchor GitHub gives it,
 *  so the docs describe the version the install line installs, not a newer main. */
export const readme = (anchor?: string) => `${REPO_URL}/blob/${COPS_VERSION}/README.md${anchor ? `#${anchor}` : ""}`
/** A file of the source at the release the pages describe, at one line: a tag does not move, so the line stays. */
export const sourceAt = (path: string, line?: number) => `${REPO_URL}/blob/${COPS_VERSION}/${path}${line ? `#L${line}` : ""}`
/** The install line of the README ("Install"), for Linux and macOS, with the release the pages describe: install.sh
 *  installs the newest full release unless COPS_VERSION names one, and a prerelease needs it named. */
export const INSTALL_LINE = `curl --proto '=https' --tlsv1.2 -fsSL https://raw.githubusercontent.com/sgnd/cops/main/install.sh | COPS_VERSION=${COPS_VERSION} sh`

/** Where a visitor asks for help, linked from the footer of every page. */
export const HELP_MAIL = "hi@efolusi.com"
export const NEW_ISSUE_URL = `${REPO_URL}/issues/new`

/** The other Efolusi products for security and servers, named in the footer. */
export const SIBLINGS = {
  komando: "https://komando.efolusi.com",
  zoyya: "https://zoyya.efolusi.com",
} as const
