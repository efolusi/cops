import { PageHero } from "../page-hero"
import { I, Soon, Ticks } from "../parts"
import { R } from "../rich"
import { SitePage } from "../site-page"
import { COMMON, pathOf, type Lang } from "@/lib/site/i18n"
import { PRICING } from "@/lib/site/copy/pricing"
import { COMMERCIAL_LICENSE_URL } from "@/lib/addresses"
import "./inner.css"

type Cell = "yes" | "no" | "soon"
/** What each plan holds, row by row: Free, Pro, Team (docs/plan.md, "Paid plan"). */
const HOLDS: { group: 0 | 1 | 2; key: "checks" | "hosted" | "team"; cells: Cell[][] }[] = [
  { group: 0, key: "checks", cells: [["yes", "yes", "yes"], ["yes", "yes", "yes"], ["yes", "yes", "yes"], ["soon", "soon", "soon"]] },
  { group: 1, key: "hosted", cells: [["no", "soon", "soon"], ["no", "soon", "soon"], ["no", "soon", "soon"], ["no", "soon", "soon"]] },
  { group: 2, key: "team", cells: [["no", "no", "soon"], ["no", "no", "soon"], ["no", "no", "soon"]] },
]
const PRO_ICONS = ["clock", "bell", "trending-up", "globe"]
const TEAM_ICONS = ["users", "user", "shield-check", "file-text"]

export function PricingPage({ lang }: { lang: Lang }) {
  const t = PRICING[lang]
  const c = COMMON[lang]
  const cell = (v: Cell) =>
    v === "yes" ? (
      <span className="yes">
        <I name="check" />
        {t.table.yes}
      </span>
    ) : v === "no" ? (
      <span className="no">
        <I name="minus" />
        {t.table.no}
      </span>
    ) : (
      <Soon lang={lang} />
    )
  const paid = (p: typeof t.plans.pro, icons: string[]) => (
    <article className="card plan">
      <div className="top">
        <h3 className="t-h3">{p.name}</h3>
        <Soon lang={lang} />
      </div>
      <div className="price">
        {p.price} <span className="badge badge-accent">{c.sample}</span>
      </div>
      <p className="per">{p.per}</p>
      <Ticks small items={p.points.map((x, k) => [icons[k], x])} />
      <a className="btn btn-secondary" href="#h-table">
        <I name="list-todo" />
        {t.plans.compare}
      </a>
    </article>
  )
  return (
    <SitePage lang={lang} page="pricing" className="pg-pricing">
      <PageHero title={t.hero.title} lead={t.hero.lead} scene="pricing" words={t.hero.words} lang={lang}>
        <div className="note enter">
          <I name="info" size={20} />
          <p className="t-small">{t.hero.note}</p>
        </div>
      </PageHero>

      <section className="sec" aria-labelledby="h-plans">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="t-h2" id="h-plans">
              {t.plans.title}
            </h2>
          </div>
          <div className="grid plans sec-body">
            <article className="card plan free">
              <div className="top">
                <h3 className="t-h3">{t.plans.free.name}</h3>
                <span className="badge badge-ready">
                  <I name="check" size={12} />
                  {t.plans.free.badge}
                </span>
              </div>
              <div className="price">{t.plans.free.price}</div>
              <p className="per">{t.plans.free.per}</p>
              <Ticks small items={t.plans.free.points.map((x) => ["check", x])} />
              <a className="btn btn-primary" href={pathOf(lang, "download")}>
                <I name="download" />
                {c.downloadCops}
              </a>
            </article>
            {paid(t.plans.pro, PRO_ICONS)}
            {paid(t.plans.team, TEAM_ICONS)}
          </div>
        </div>
      </section>

      <section className="sec sunken" aria-labelledby="h-table">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="t-h2" id="h-table">
              {t.table.title}
            </h2>
            <p className="t-lead">{t.table.lead}</p>
          </div>
          <div className="tablewrap holds stack-table sec-body">
            <table className="table">
              <thead>
                <tr>
                  {t.table.head.map((h) => (
                    <th scope="col" key={h}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {HOLDS.flatMap(({ group, key, cells }) => [
                  <tr className="grp" key={key}>
                    <th colSpan={4} scope="colgroup">
                      {t.table.groups[group]}
                    </th>
                  </tr>,
                  ...cells.map((row, k) => (
                    <tr key={`${key}-${k}`}>
                      <th scope="row">{t.table.rows[key][k]}</th>
                      {row.map((v, j) => (
                        <td key={j} data-h={t.table.head[j + 1]}>
                          {cell(v)}
                        </td>
                      ))}
                    </tr>
                  )),
                ])}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="sec" aria-labelledby="h-licence">
        <div className="wrap duo licence">
          <div className="copy">
            <h2 className="t-h2" id="h-licence">
              {t.licence.title}
            </h2>
            <p className="t-lead">{t.licence.lead}</p>
          </div>
          <div className="side">
            <div className="card">
              <span className="disc ink">
                <I name="file-text" size={24} />
              </span>
              <h3 className="t-h4">{t.licence.card}</h3>
              <p className="t-small">{t.licence.from}</p>
              <a className="btn btn-secondary" href={COMMERCIAL_LICENSE_URL}>
                <I name="external-link" />
                {t.licence.read}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="sec sunken" aria-labelledby="h-qa">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="t-h2" id="h-qa">
              {t.qa.title}
            </h2>
          </div>
          <div className="qa sec-body">
            {t.qa.items.map(([q, a]) => (
              <div key={q}>
                <h3 className="t-h4">{q}</h3>
                <p className="t-body">
                  <R t={a} />
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </SitePage>
  )
}
