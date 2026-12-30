import { Fragment } from "react"
import { PageHero } from "../page-hero"
import { I, Mark, Soon, Ticks } from "../parts"
import { R } from "../rich"
import { SitePage } from "../site-page"
import type { Lang } from "@/lib/site/i18n"
import { sourceAt } from "@/lib/addresses"
import { COMPARE, PROOFS, type Proof } from "@/lib/site/copy/compare"
import "./inner.css"

/** Links to what shows a claim, in sgnd/cops at the release the page describes: its tests, or its code. */
function Proofs({ of, lang }: { of: Proof[]; lang: Lang }) {
  const t = COMPARE[lang]
  return of.map((p, k) => (
    <Fragment key={p.file + p.line}>
      {k > 0 ? " " : null}
      <a className="proof" href={sourceAt(p.file, p.line)}>
        {"test" in p ? `${t.test} ${p.test}` : `${t.code} ${p.file}`}
      </a>
    </Fragment>
  ))
}

export function ComparePage({ lang }: { lang: Lang }) {
  const t = COMPARE[lang]
  return (
    <SitePage lang={lang} page="compare" className="pg-compare">
      <PageHero title={t.hero.title} lead={t.hero.lead} scene="compare" words={t.hero.words} lang={lang} />

      <section className="sec" aria-labelledby="h-two">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="t-h2" id="h-two">
              {t.two.title}
            </h2>
          </div>
          <div className="grid sec-body">
            <article className="card versus by-hand">
              <div className="head">
                <span className="disc ink">
                  <I name="layers" size={24} />
                </span>
                <h3 className="t-h3">{t.two.byHand.title}</h3>
              </div>
              <Ticks items={t.two.byHand.points.map((p) => ["minus", p])} />
            </article>
            <article className="card versus with">
              <div className="head">
                <span className="logo">
                  <span className="mark">
                    <Mark size={40} />
                  </span>
                </span>
                <h3 className="t-h3">{t.two.with.title}</h3>
              </div>
              <Ticks
                items={t.two.with.points.map((p, k) => [
                  "check",
                  <>
                    {p}. <Proofs of={PROOFS.with[k]} lang={lang} />
                  </>,
                ])}
              />
            </article>
          </div>
        </div>
      </section>

      <section className="sec sunken" aria-labelledby="h-jobs">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="t-h2" id="h-jobs">
              {t.jobs.title}
            </h2>
            <p className="t-lead">{t.jobs.lead}</p>
          </div>
          <div className="tablewrap jobs stack-table sec-body">
            <table className="table">
              <thead>
                <tr>
                  {t.jobs.head.map((h) => (
                    <th scope="col" key={h}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.jobs.rows.map(([job, apart, cops], k) => (
                  <tr key={job}>
                    <th scope="row">{job}</th>
                    <td data-h={t.jobs.head[1]}>{apart}</td>
                    <td data-h={t.jobs.head[2]}>
                      <R t={cops} />. <Proofs of={PROOFS.jobs[k]} lang={lang} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="sec" aria-labelledby="h-lines">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="t-h2" id="h-lines">
              {t.lines.title}
            </h2>
            <p className="t-lead">{t.lines.lead}</p>
          </div>
          <div className="limits sec-body">
            <article className="card">
              <span className="disc ink">
                <I name="package" size={24} />
              </span>
              <h3 className="t-h3">{t.lines.next.title}</h3>
              <p className="t-body">
                {t.lines.next.body} <Proofs of={PROOFS.next} lang={lang} />
              </p>
              <div className="chips">
                {t.lines.next.kinds.map((k) => (
                  <span key={k}>{k}</span>
                ))}
                <Soon lang={lang} />
              </div>
            </article>
            <article className="card">
              <span className="disc red">
                <I name="ban" size={24} />
              </span>
              <h3 className="t-h3">{t.lines.not.title}</h3>
              <Ticks small no items={t.lines.not.items.map((p) => ["x", p])} />
              <p className="t-small">
                <a className="proof" href={`${sourceAt("docs/plan.md")}#what-cops-will-not-do`}>
                  {t.lines.not.link}
                </a>
              </p>
            </article>
          </div>
        </div>
      </section>
    </SitePage>
  )
}
