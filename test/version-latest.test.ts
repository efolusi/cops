import { describe, expect, it } from "vitest"
import { COPS_VERSION } from "../lib/site/version"

// COPS_VERSION (lib/site/version.ts) is the one release the pages install and the contract test checks against.
// This guard fails when it falls behind the newest sgnd/cops release, so the hero install line and the version
// chip can never quietly offer an old build. Runs in CI, where the network and GITHUB_TOKEN are present; skipped
// locally so the offline suite stays hermetic. When the guard fails: move COPS_VERSION to the named tag and
// re-run the contract test against it.
const run = process.env.CI ? describe : describe.skip

run("the pinned release", () => {
  it("is the newest sgnd/cops release", async () => {
    const headers: Record<string, string> = { "User-Agent": "cops-site-ci", Accept: "application/vnd.github+json" }
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
    // The list is newest-first and includes prereleases, so [0] is the latest release of any kind.
    const res = await fetch("https://api.github.com/repos/sgnd/cops/releases?per_page=1", { headers })
    if (!res.ok) {
      // In CI the token is present, so a failed lookup is a real failure, not a skip: a quiet skip would
      // hide a stale version the way a silent release-lookup failure once left pages reading "Coming soon".
      // Only a run without a token (a laptop) may skip, and it says so.
      if (process.env.GITHUB_TOKEN) {
        expect(res.ok, `GitHub releases API returned ${res.status}`).toBe(true)
      }
      console.warn(`version-latest: skipped (no GITHUB_TOKEN), GitHub releases API returned ${res.status}`)
      return
    }
    const releases = (await res.json()) as { tag_name: string }[]
    expect(releases.length).toBeGreaterThan(0)
    expect(releases[0].tag_name, "COPS_VERSION is behind the newest sgnd/cops release; bump lib/site/version.ts").toBe(COPS_VERSION)
  })
})
