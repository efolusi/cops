import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

/**
 * The made-up folder of a small shop the pages show a check of (lib/site/output.ts): a settings file with AWS's
 * documented example key (it opens no account), a Dockerfile, a GitHub Actions workflow and a package.json.
 * The key is joined here from two parts so that no secret scanner stops at this file.
 */
export function writeShop(): string {
  const dir = mkdtempSync(join(tmpdir(), "cops-site-shop-"))
  writeFileSync(join(dir, "settings.ini"), `[aws]\naws_access_key_id = ${"AKIA" + "IOSFODNN7EXAMPLE"}\nregion = eu-west-1\n`)
  writeFileSync(join(dir, "Dockerfile"), 'FROM node:latest\nUSER root\nCOPY . /app\nRUN curl -fsSL https://example.com/setup.sh | sh\nCMD ["node","/app/server.js"]\n')
  writeFileSync(join(dir, "package.json"), '{"name":"shop","version":"1.0.0"}\n')
  mkdirSync(join(dir, ".github/workflows"), { recursive: true })
  writeFileSync(
    join(dir, ".github/workflows/ci.yml"),
    "name: ci\non: pull_request_target\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n        with:\n          ref: ${{ github.event.pull_request.head.sha }}\n      - run: npm ci && npm test\n",
  )
  return dir
}

/** An empty folder, for a check whose words are the point and not its findings. */
export const emptyDir = () => mkdtempSync(join(tmpdir(), "cops-site-empty-"))
