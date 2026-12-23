import { COPS_VERSION } from "./site/version"

/**
 * Every address of cops that a visitor can see or follow. Other files read from here; none spells a host out.
 * test/addresses.test.ts keeps every link of the pages on a host that answers.
 */
export const SITE_HOST = "cops.efolusi.com"

/** Where the command line lives. */
export const REPO_URL = "https://github.com/sgnd/cops"
export const SECURITY_URL = `${REPO_URL}/blob/main/SECURITY.md`
export const RELEASES_URL = `${REPO_URL}/releases`
/** The release the pages describe (COPS_VERSION), and one of its files, as the release workflow names them. */
export const RELEASE_URL = `${RELEASES_URL}/tag/${COPS_VERSION}`
export const releaseFile = (file: string) => `${RELEASES_URL}/download/${COPS_VERSION}/${file}`
export const PLAN_URL = `${REPO_URL}/blob/main/docs/plan.md`
export const COMMERCIAL_LICENSE_URL = `${REPO_URL}/blob/main/COMMERCIAL_LICENSE.md`
/** A part of the README, by the anchor GitHub gives its heading. */
export const readme = (anchor = "readme") => `${REPO_URL}#${anchor}`
/** The install line of the README ("Install"), for Linux and macOS, with the release the pages describe: install.sh
 *  installs the newest full release unless COPS_VERSION names one, and a prerelease needs it named. */
export const INSTALL_LINE = `curl --proto '=https' --tlsv1.2 -fsSL https://raw.githubusercontent.com/sgnd/cops/main/install.sh | COPS_VERSION=${COPS_VERSION} sh`

/** The other Efolusi products for security and servers, named in the footer. */
export const SIBLINGS = {
  komando: "https://komando.efolusi.com",
  zoyya: "https://zoyya.efolusi.com",
} as const
