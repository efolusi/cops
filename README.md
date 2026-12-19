# cops site

The website of cops: the landing page of the open-source command line (https://github.com/sgnd/cops).
It is a Next.js site built with OpenNext and served by the Cloudflare Worker `cops` (`wrangler.jsonc`) on `cops.efolusi.com`.

The landing page is English at `/` and Indonesian at `/id`. All its text is in `lib/landing/copy.ts`, and the output of the command line that it shows is in
`lib/landing/output.ts`. There is no
release of the command line yet, so the page names the commit it was checked against (`CHECKED_COMMIT`) and says how to
build the command line from source. Every command, flag, number and line of output on the page is read from the Go source of that
commit by `test/cli-source.test.ts`; a run shown on the page was made on a made-up folder, and a block that was not run says so.

Each language has its own root layout, `app/(en)` and `app/(id)`, so `<html lang>` is right on both and every page is
prerendered at build time. The one route that is not is `/healthz` (see below).

- `app/`: the pages, the social cards (`app/og/<lang>.png`), `robots.txt`, the sitemap and `/healthz`.
- `components/features/landing/`: the landing page, its stylesheet, the 404 and the error body.
- `lib/addresses.ts`: every address the site shows. No other file spells a host out; `test/addresses.test.ts` keeps each link on a host that answers.
- `lib/landing/copy.ts`: the text and the pinned numbers.
- `lib/landing/output.ts`: what the command line prints, as shown on the page, with every cut marked.

Pages that do not exist yet: the docs of the command line, and anything with an account, a price or a cloud.

## Develop

Node 26.13.1 and pnpm 11.24.0 (`npm install -g pnpm@11.24.0`).

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm test
pnpm lint
pnpm typecheck
pnpm preview    # builds with OpenNext and serves it with wrangler, the way Cloudflare runs it
```

`pnpm test` skips the tests that read the Go source of the command line unless `COPS_CLI_DIR` names a checkout of
`sgnd/cops` at the commit that `CHECKED_COMMIT` starts. CI does that. To run them by hand:

```bash
git clone https://github.com/sgnd/cops.git cops-cli && git -C cops-cli checkout <commit of ci.yml>
COPS_CLI_DIR=$PWD/cops-cli pnpm test
```

The folder `cops-cli/` is ignored by git, the tests, the linter and the type check. So is `.scratch/`, for screenshots
and runs of the command line on made-up folders.

The page loads styles from its own files only and runs no inline handler (`style-src 'self'` and `script-src-attr
'none'` in `next.config.mjs`): write no `style` attribute and no `<style>` element; `test/next-config.test.ts` reads the sources for both.

When the command line moves on, read the page against the new source, change the text that is no longer true, then move
`CHECKED_COMMIT` in `lib/landing/copy.ts` and `ref:` in `.github/workflows/ci.yml` together.

## `/healthz`

`GET /healthz` answers `{"ok":true,"release":"<commit>"}` with `Cache-Control: no-store`. The site has no database, so
"healthy" means the Worker answers and says which build it is. The commit is `GITHUB_SHA`, which GitHub Actions sets in
every step; `next.config.mjs` inlines it at build time, so the deploy workflow needs no change. A build outside CI says
`"release":"dev"`. After a deploy, compare it from outside with the commit of the tag.

## Deploy

`.github/workflows/deploy.yml` deploys from a `v*` tag on `main`, with the `CLOUDFLARE_API_TOKEN` secret and the
`CLOUDFLARE_ACCOUNT_ID` variable of the `production` environment. Every change reaches `main` through a pull request.
