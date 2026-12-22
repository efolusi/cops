import type { ReactNode } from "react"
import { BrandMark } from "@/components/shared/brand-mark"
import { LandingThemeToggle } from "@/components/features/landing/landing-theme-toggle"
import { Terminal } from "@/components/features/landing/terminal"
import { Inline } from "@/components/features/landing/words"
import { LEGAL_ENTITY } from "@/lib/legal"
import { COPY, DATA_SOURCES, PATHS, type Lang } from "@/lib/landing/copy"
import { AGENT_BLUE, AGENT_RED, BUILD, CHECK_TERMINALS, NO_DATA, PROMPT, SAMPLE, WITH_DATA } from "@/lib/landing/output"
import { REPO_URL } from "@/lib/addresses"

import "./landing.css"

/**
 * Public landing page, shown at "/" (English) and "/id" (Indonesian).
 *
 * Reading this as: product landing for a command line, for developers and the
 * AI agents they run, in the family language of the Efolusi flagship page
 * (Meridian), dial ENERGY 2 / RHYTHM 3 / MOTION 1. Calm in motion because the
 * product is a security tool and an overstated claim is the worst thing it could
 * make: the page shows what the command line really prints, where the page talks
 * about it, and says what it does not do.
 *
 * Each section has its own shape, because each has its own job:
 *  - hero: the claim on the left, what to do on the right, then the run itself;
 *  - checks: a title that stays while four checks pass by, each with its own output;
 *  - teams: two different kinds of panel (blue is inside and solid, red is outside and
 *    dashed), then what a program gets;
 *  - limits: one statement set large, with the two runs that prove it;
 *  - build: a dark band with the commands and two answers.
 *
 * POSITIONING: cops is an open-source command line that checks a project from the
 * inside (the blue team) and a host from the outside (the red team). There is no
 * release, so the page says how to build it and that release archives are coming soon. All text is in
 * lib/landing/copy.ts and all output in lib/landing/output.ts; the copy rule is
 * stated there. The page has no sign-in, no price and no cloud, because none exists.
 *
 * Links on this page are plain anchors, not next/link, on purpose: "/" and "/id"
 * have different root layouts (app/(en), app/(id)), each with its own `<html
 * lang>`, so a click between them has to be a full page load.
 */

function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="kl-flink" href={href}>
      {children}
    </a>
  )
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

/** Blue team works inside the project: a frame with the lines of a file in it. */
function InsideGlyph() {
  return (
    <svg className="kl-glyph" viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <rect x="4" y="4" width="24" height="24" rx="3" />
      <path d="M10 11h12M10 16h12M10 21h7" />
    </svg>
  )
}

/** Red team works from outside: a dashed boundary with an arrow that reaches in. */
function OutsideGlyph() {
  return (
    <svg className="kl-glyph" viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <circle cx="19" cy="16" r="11" strokeDasharray="3.4 3.4" />
      <path d="M2 16h13M11 11.5l4.5 4.5-4.5 4.5" />
    </svg>
  )
}

export function LandingPage({ lang }: { lang: Lang }) {
  const c = COPY[lang]
  const other = c.header.otherLanguage

  return (
    <div className="kl">
      <header className="kl-header">
        <div className="kl-wrap kl-header__row">
          <a href={PATHS[lang]} className="kl-brand" aria-label={c.header.homeLabel}>
            <BrandMark size={24} />
            <span className="kl-brand__word">cops</span>
          </a>
          <nav className="kl-nav" aria-label={c.header.navLabel}>
            <a href="#checks">{c.header.nav.checks}</a>
            <a href="#teams">{c.header.nav.teams}</a>
            <a href="#limits">{c.header.nav.limits}</a>
            <a href="#build">{c.header.nav.build}</a>
          </nav>
          <div className="kl-actions">
            <a href={PATHS[other.lang]} hrefLang={other.lang} lang={other.lang} className="kl-lang">
              {other.label}
            </a>
            <LandingThemeToggle labelToLight={c.header.themeToLight} labelToDark={c.header.themeToDark} />
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="kl-main">
        <section className="kl-hero">
          <div className="kl-wrap">
            <div className="kl-hero__top">
              <h1>
                {c.hero.before}
                <span className="kl-italic">{c.hero.accent}</span>
                {c.hero.after}
              </h1>
              <div className="kl-hero__side">
                <p className="kl-hero__sub">{c.hero.sub}</p>
                <div className="kl-hero__ctas">
                  <a href="#build" className="kl-btn kl-btn--primary kl-btn--arrow">
                    {c.hero.build}
                    <span className="kl-btn__arrow" aria-hidden="true">
                      <ArrowIcon />
                    </span>
                  </a>
                  <a href={REPO_URL} className="kl-btn kl-btn--outline">
                    {c.hero.github}
                  </a>
                </div>
                <p className="kl-proof">
                  {c.hero.proof} <a href="#limits">{c.hero.proofLink}</a>
                </p>
              </div>
            </div>
            <Terminal data={SAMPLE} lang={lang} variant="hero" />
          </div>
        </section>

        <section id="checks" className="kl-sec kl-sec--rule">
          <div className="kl-wrap kl-checks">
            <div className="kl-checks__intro">
              <h2>{c.checks.title}</h2>
              <p className="kl-lede">{c.checks.lede}</p>
              <p className="kl-note">
                {c.checks.sourcesLead}{" "}
                {DATA_SOURCES.map((source, index) => (
                  <span key={source.name}>
                    {index > 0 ? ", " : null}
                    <a href={source.url}>{source.name}</a>
                  </span>
                ))}
                .
              </p>
            </div>
            <div className="kl-checks__list">
              {c.checks.rows.map((row, index) => (
                <article key={row.title} className="kl-check">
                  <h3>{row.title}</h3>
                  <p>
                    <Inline text={row.body} />
                  </p>
                  <Terminal data={CHECK_TERMINALS[index]} lang={lang} />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="teams" className="kl-sec kl-sec--sunk">
          <div className="kl-wrap">
            <div className="kl-head">
              <h2>{c.teams.title}</h2>
              <p className="kl-lede">{c.teams.lede}</p>
            </div>
            <div className="kl-teams">
              <article className="kl-team kl-team--blue">
                <div className="kl-team__top">
                  <InsideGlyph />
                  <h3>{c.teams.blue.title}</h3>
                </div>
                <p>
                  <Inline text={c.teams.blue.body} />
                </p>
                <p className="kl-who">{c.teams.blue.who}</p>
              </article>
              <article className="kl-team kl-team--red">
                <div className="kl-team__top">
                  <OutsideGlyph />
                  <h3>{c.teams.red.title}</h3>
                </div>
                <p>
                  <Inline text={c.teams.red.body} />
                </p>
                <p className="kl-who">{c.teams.red.who}</p>
                <Terminal data={PROMPT} lang={lang} />
              </article>
            </div>
            <div className="kl-program">
              <div>
                <h3>{c.teams.program.title}</h3>
                <p>
                  <Inline text={c.teams.program.body} />
                </p>
              </div>
              <div className="kl-program__runs">
                <Terminal data={AGENT_BLUE} lang={lang} />
                <Terminal data={AGENT_RED} lang={lang} />
              </div>
            </div>
          </div>
        </section>

        <section id="limits" className="kl-sec kl-sec--rule">
          <div className="kl-wrap">
            <div className="kl-head">
              <h2>{c.limits.title}</h2>
              <p className="kl-lede">{c.limits.lede}</p>
            </div>
            <div className="kl-limits__top">
              <div className="kl-limits__text">
                <p className="kl-statement">{c.limits.statement.title}</p>
                <p>{c.limits.statement.body}</p>
                <h3>{c.limits.lockfiles.title}</h3>
                <p>
                  <Inline text={c.limits.lockfiles.body} />
                </p>
              </div>
              <div className="kl-limits__runs">
                <Terminal data={NO_DATA} lang={lang} />
                <Terminal data={WITH_DATA} lang={lang} />
              </div>
            </div>
            <dl className="kl-limits__list">
              {c.limits.items.map((item) => (
                <div key={item.title}>
                  <dt>{item.title}</dt>
                  <dd>
                    <Inline text={item.body} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="build" className="kl-sec kl-band">
          <div className="kl-wrap kl-band__grid">
            <div className="kl-band__main">
              <h2>{c.build.title}</h2>
              <p className="kl-band__lede">{c.build.lede}</p>
              <Terminal data={BUILD} lang={lang} />
              <p className="kl-band__note">
                <Inline text={c.build.note} />
              </p>
              <div className="kl-hero__ctas kl-band__ctas">
                <a href={REPO_URL} className="kl-btn kl-btn--cream kl-btn--arrow">
                  {c.hero.github}
                  <span className="kl-btn__arrow" aria-hidden="true">
                    <ArrowIcon />
                  </span>
                </a>
              </div>
            </div>
            <div className="kl-answers">
              <h3>{c.build.answers.title}</h3>
              <dl>
                {c.build.answers.items.map((item) => (
                  <div key={item.q}>
                    <dt>{item.q}</dt>
                    <dd>
                      <Inline text={item.a} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      </main>

      <footer className="kl-footer">
        <div className="kl-wrap">
          <div className="kl-footer__top">
            <div className="kl-footer__brand">
              <span className="kl-brand">
                <BrandMark size={20} />
                <span className="kl-brand__word">cops</span>
              </span>
              <p className="kl-footer__tag">{c.footer.tag}</p>
            </div>
            {[c.footer.product, c.footer.project, c.footer.legal].map((column) => (
              <div key={column.title}>
                <h3>{column.title}</h3>
                <ul>
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <FooterLink href={link.href}>{link.label}</FooterLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="kl-footer__bottom">
            <p>
              &copy; {new Date().getFullYear()} {LEGAL_ENTITY}. {c.footer.rights}
            </p>
            <p>{c.footer.madeIn}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
