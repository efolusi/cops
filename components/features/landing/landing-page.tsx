import type { ReactNode } from "react"
import { BrandMark } from "@/components/shared/brand-mark"
import { LandingThemeToggle } from "@/components/features/landing/landing-theme-toggle"
import { Commands, Inline, Transcript } from "@/components/features/landing/words"
import { LEGAL_ENTITY } from "@/lib/legal"
import {
  BUILD_COMMANDS,
  COPY,
  DATA_SOURCES,
  PATHS,
  SAMPLE_COMMAND,
  SAMPLE_OUTPUT,
  type Lang,
} from "@/lib/landing/copy"
import { REPO_URL } from "@/lib/addresses"

import "./landing.css"

/**
 * Public landing page, shown at "/" (English) and "/id" (Indonesian).
 *
 * Reading this as: product landing for a command line, for developers and the
 * AI agents they run, in the family language of the Efolusi flagship page
 * (Meridian), dial ENERGY 1 / RHYTHM 2 / MOTION 1. Calm because the product is a
 * security tool and an overstated claim is the worst thing it could make: the page
 * shows real output and says what the command line does not do.
 *
 * POSITIONING: cops is an open-source command line that checks a project from the
 * inside (the blue team) and a host from the outside (the red team). There is no
 * release, so the page says how to build it and that it is early. All text is in
 * lib/landing/copy.ts; the copy rule is stated there. The page has no sign-in, no
 * price and no cloud, because none exists.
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
            <a href="#faq">{c.header.nav.faq}</a>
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
            <h1>
              {c.hero.before}
              <span className="kl-italic">{c.hero.accent}</span>
              {c.hero.after}
            </h1>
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
            <p className="kl-proof">{c.hero.proof}</p>
            <div className="kl-sample">
              <Transcript command={SAMPLE_COMMAND} output={SAMPLE_OUTPUT} label={c.hero.sampleLabel} />
              <p className="kl-note kl-note--left">{c.hero.sampleNote}</p>
            </div>
          </div>
        </section>

        <section id="checks" className="kl-sec kl-sec--rule">
          <div className="kl-wrap">
            <div className="kl-head">
              <h2>{c.checks.title}</h2>
              <p className="kl-lede">{c.checks.lede}</p>
            </div>
            <div className="kl-rows">
              {c.checks.rows.map((row) => (
                <div key={row.title} className="kl-row">
                  <div>
                    <h3>{row.title}</h3>
                    <p>
                      <Inline text={row.body} />
                    </p>
                  </div>
                  <Commands lines={row.commands} label={row.label} />
                </div>
              ))}
            </div>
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
        </section>

        <section id="teams" className="kl-sec kl-sec--rule">
          <div className="kl-wrap">
            <div className="kl-head">
              <h2>{c.teams.title}</h2>
              <p className="kl-lede">{c.teams.lede}</p>
            </div>
            <div className="kl-teams">
              {[c.teams.blue, c.teams.red].map((team) => (
                <div key={team.title} className="kl-team">
                  <h3>{team.title}</h3>
                  <p>
                    <Inline text={team.body} />
                  </p>
                </div>
              ))}
            </div>
            <div className="kl-program">
              <div>
                <h3>{c.teams.program.title}</h3>
                <p>
                  <Inline text={c.teams.program.body} />
                </p>
              </div>
              <Commands lines={c.teams.programCommands} label={c.teams.programLabel} />
            </div>
          </div>
        </section>

        <section id="limits" className="kl-sec kl-sec--sunk">
          <div className="kl-wrap">
            <div className="kl-head">
              <h2>{c.limits.title}</h2>
              <p className="kl-lede">{c.limits.lede}</p>
            </div>
            <dl className="kl-limits">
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

        <section id="build" className="kl-sec kl-sec--rule">
          <div className="kl-wrap">
            <div className="kl-head">
              <h2>{c.build.title}</h2>
              <p className="kl-lede">{c.build.lede}</p>
            </div>
            <div className="kl-install">
              <Commands lines={BUILD_COMMANDS} label={c.build.label} />
              <p className="kl-note">
                <Inline text={c.build.note} />
              </p>
            </div>
          </div>
        </section>

        <section id="faq" className="kl-sec kl-sec--rule">
          <div className="kl-wrap">
            <div className="kl-head">
              <h2>{c.faq.title}</h2>
            </div>
            <dl className="kl-faq">
              {c.faq.items.map((item) => (
                <div key={item.q}>
                  <dt>{item.q}</dt>
                  <dd>
                    <Inline text={item.a} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="kl-sec kl-band">
          <div className="kl-wrap">
            <h2>
              {c.band.before}
              <span className="kl-italic">{c.band.accent}</span>
              {c.band.after}
            </h2>
            <p>{c.band.body}</p>
            <div className="kl-hero__ctas">
              <a href={REPO_URL} className="kl-btn kl-btn--cream kl-btn--arrow">
                {c.hero.github}
                <span className="kl-btn__arrow" aria-hidden="true">
                  <ArrowIcon />
                </span>
              </a>
              <a href="#build" className="kl-textlink">
                {c.band.build}
              </a>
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
