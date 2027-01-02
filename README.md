# Cops site

The website of Cops, the open-source command line (https://github.com/sgnd/cops). It is a Next.js site built with
OpenNext and served by the Cloudflare Worker `cops` (`wrangler.jsonc`) on `cops.efolusi.com`.

Every page is in English and Indonesian: `/en`, `/en/security`, `/en/compare`, `/en/pricing`, `/en/docs`,
`/en/download`, `/en/logo`, and the same under `/id`. `/` is only the language picker: a 307 to the language the reader
opened last, or the one of the browser, or of the country, or English. A page remembers its language with its own script
(the cookie `lang`), so no answer sets a cookie. The addresses from before `/en` (`/pricing` and the others) answer a 308
to the page under `/en` (`lib/language-redirect.ts`). `/en/states` and `/id/states` are the board of every control's
states and every movement, for the people who build the site; it is not indexed. Each language has its own root layout,
`app/(en)` and `app/(id)`, so `<html lang>` is right on both and every page is prerendered at build time. The one route
that is not is `/healthz`.
An address that has no page gets the 404 in its own language: the Worker answers one under `/id` with `/id/missing`
(`lib/not-found-language.ts`).

An AI agent gets the same pages as Markdown: a page answers its copy to `Accept: text/markdown`, and at its address with
`.md` (`/en/pricing.md`). The Worker build makes the copies from the prerendered pages (`scripts/markdown.mjs`), and the
Worker chooses the answer and adds the `Link` header (`lib/agent-answer.ts`). `robots.txt` is the one of every Efolusi
site. `/.well-known/agent-skills/index.json` names the agent skill of the command line, served from
`public/.well-known/agent-skills/cops/SKILL.md`.

- `lib/site/version.ts`: the release of the command line the pages describe and install, `COPS_VERSION`. The one
  place it is written.
- `lib/site/i18n.ts`: the languages, the pages and their addresses, the words every page shares.
- `lib/site/copy/<page>.ts`: the text of each page, in both languages.
- `lib/site/start.ts`: the commands after the install, and the sentences the home, docs and download pages share.
- `lib/site/output.ts`: what the command line prints, as the pages show it, word for word.
- `lib/site/art.ts`: the isometric pictures, drawn at build time from Meridian's tokens, with one sentence each for a
  screen reader.
- `components/site/`: the header, the footer, the parts, and one component and one stylesheet per page group in `pages/`.
- `lib/addresses.ts`: every address the site shows. No other file spells a host out.
- `app/`: the routes, the social cards (`app/og/<lang>.png`), `robots.txt`, the sitemap and `/healthz`.

The look is Meridian 2.22.3 (`@efolusi/meridian`, pinned exactly): its tokens, its icons and its fonts. Where the
approved design differs from a Meridian default, the design wins, and the reason is a comment beside the rule.

## Develop

Node 26.13.1 and pnpm 11.24.0 (`npm install -g pnpm@11.24.0`).

```bash
pnpm install
pnpm dev        # http://localhost:3000/en (the picker at / is in the Worker: pnpm preview)
pnpm test
pnpm lint
pnpm typecheck
pnpm preview    # builds with OpenNext and serves it with wrangler, the way Cloudflare runs it
```

`test/cli-contract.test.ts` runs the release of the command line the pages describe, and fails on a command, a flag
or a printed line a page shows that the release does not have. It reads the command table from the program itself
(`cops schema` and `--help` as JSON). CI downloads the release named by `COPS_VERSION`, checks it against the
release's `checksums.txt`, and sets `COPS_BIN`. By hand, point `COPS_BIN` at a Cops you built; without it the test is
skipped:

```bash
COPS_BIN=$HOME/.local/bin/cops pnpm test
```

When Cops is released again: move `COPS_VERSION`, copy `skills/cops/SKILL.md` of that release over the one in
`public/.well-known/agent-skills/cops/`, run the test, and change what it says is no longer true.

`test/compare-proofs.test.ts` reads, in CI, the tests of Cops the compare page links, at that release: when a test moved,
change its line in `PROOFS` (`lib/site/copy/compare.ts`).

`test/browser/` reads what headless Chrome computed on the built pages, every page in both languages and both themes:
no shadow on the primary button, every icon at 3:1 or more against its tile, the design's focus ring at every Tab
stop, no control drawn by the browser, and the look of a control only on a control. `accessibility.e2e.ts` runs axe-core
on every page, light and dark, at 390 and 1280 px, and fails on a serious or critical finding of WCAG A or AA. They need
the production build running; CI starts it after the build. Chrome is found at its usual place, or at `CHROME_PATH`:

```bash
pnpm run build && pnpm exec next start -p 3000 &
SITE_URL=http://127.0.0.1:3000 pnpm test:browser
```

`test/worker/` asks the built Worker over HTTP: the picker, the redirects, the headers, the 404s and what an AI agent
gets, which `next start`
does not have. CI runs it after the Worker build:

```bash
pnpm preview &
WORKER_URL=http://localhost:8787 pnpm test:worker
```

The folder `cops-cli/` (the download) is ignored by git, the tests, the linter and the type check. So is `.scratch/`.

The pages load styles from their own files only and run no inline handler (`style-src 'self'` and `script-src-attr
'none'` in `next.config.mjs`): write no `style` attribute and no `<style>` element; `test/next-config.test.ts` reads
the sources for both.

## `/healthz`

`GET /healthz` answers `{"ok":true,"release":"<commit>"}` with `Cache-Control: no-store`. The site has no database, so
"healthy" means the Worker answers and says which build it is. The commit is `GITHUB_SHA`, which GitHub Actions sets in
every step; `next.config.mjs` inlines it at build time, so the deploy workflow needs no change. A build outside CI says
`"release":"dev"`. After a deploy, compare it from outside with the commit of the tag.

## Deploy

`.github/workflows/deploy.yml` deploys from a `v*` tag on `main`, with the `CLOUDFLARE_API_TOKEN` secret and the
`CLOUDFLARE_ACCOUNT_ID` variable of the `production` environment. Every change reaches `main` through a pull request.
