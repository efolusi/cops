/**
 * Every address of cops that a visitor can see or follow. Other files read from
 * here; none spells a host out. test/addresses.test.ts keeps every link of the
 * page on a host that answers.
 */
export const SITE_HOST = "cops.efolusi.com"
export const EFOLUSI_URL = "https://efolusi.com"
export const CONTACT_EMAIL = "hi@efolusi.com"

/** Efolusi documents that apply to every product, cops included. One per language. */
export const PLATFORM_TERMS_URL: Record<"en" | "id", string> = {
  en: `${EFOLUSI_URL}/en/terms`,
  id: `${EFOLUSI_URL}/id/terms`,
}
export const PLATFORM_PRIVACY_URL: Record<"en" | "id", string> = {
  en: `${EFOLUSI_URL}/en/privacy`,
  id: `${EFOLUSI_URL}/id/privacy`,
}

/** Where the command line lives, and the public data it reads. */
export const REPO_URL = "https://github.com/sgnd/cops"
export const ISSUES_URL = `${REPO_URL}/issues`
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`
export const SECURITY_URL = `${REPO_URL}/blob/main/SECURITY.md`
export const OSV_URL = "https://osv.dev"
export const CISA_KEV_URL = "https://www.cisa.gov/known-exploited-vulnerabilities-catalog"
export const EPSS_URL = "https://www.first.org/epss/"
