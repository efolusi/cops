import { PageHero } from "../page-hero"
import { I, Quiet, Ticks } from "../parts"
import { R, wholeFlags } from "../rich"
import { SitePage } from "../site-page"
import { Term } from "../terminal"
import { BLUE_HELP } from "@/lib/site/output"
import { COMMON, pathOf, type Lang } from "@/lib/site/i18n"
import { DOCS } from "@/lib/site/copy/docs"
import { AFTER_INSTALL } from "@/lib/site/start"
import { INSTALL_LINE, PLAN_URL, readme } from "@/lib/addresses"
import "./inner.css"

const START_ICONS = ["terminal", "database", "badge-check"]

const GUIDE_ICONS = ["rocket", "scan", "database", "file-text", "shield-check"]

export function DocsPage({ lang }: { lang: Lang }) {
  const t = DOCS[lang]
  const c = COMMON[lang]
  return (
    <SitePage lang={lang} page="docs" className="pg-docs">
      <PageHero title={t.hero.title} lead={t.hero.lead} scene="docs" words={t.hero.words} lang={lang}>
        <div className="actions enter">
          <a className="btn btn-primary" href={pathOf(lang, "download")}>
            <I name="download" />
            {c.downloadCops}
          </a>
          <a className="btn btn-secondary" href={readme()}>
            <I name="book-open" />
            {t.hero.readme}
          </a>
        </div>
      </PageHero>

      <section className="sec sunken" id="start" aria-labelledby="h-start">
        <div className="wrap duo">
          <div className="copy">
            <h2 className="t-h2" id="h-start">
              {t.start.title}
            </h2>
            <p className="t-lead">{t.start.lead}</p>
            <Ticks small items={t.start.notes.map((p, k) => [START_ICONS[k], <R key={k} t={p} />])} />
          </div>
          <div className="side">
            {[INSTALL_LINE, ...AFTER_INSTALL].map((cmd) => (
              <Quiet cmd={cmd} lang={lang} key={cmd} />
            ))}
          </div>
        </div>
      </section>

      <section className="sec" aria-labelledby="h-guides">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="t-h2" id="h-guides">
              {t.guides.title}
            </h2>
          </div>
          <div className="paths sec-body">
            {t.guides.items.map(([anchor, h, p], k) => (
              <a className="card" href={readme(anchor)} key={anchor}>
                <span className="disc">
                  <I name={GUIDE_ICONS[k]} size={24} />
                </span>
                <h3 className="t-h4">{h}</h3>
                <p className="t-small">
                  <R t={p} />
                </p>
                <span className="go">
                  {t.guides.open}
                  <I name="arrow-right" />
                </span>
              </a>
            ))}
            <a className="card" href={PLAN_URL}>
              <span className="disc">
                <I name="list-todo" size={24} />
              </span>
              <h3 className="t-h4">{t.guides.roadmap[0]}</h3>
              <p className="t-small">{t.guides.roadmap[1]}</p>
              <span className="go">
                {t.guides.openRoadmap}
                <I name="arrow-right" />
              </span>
            </a>
          </div>
        </div>
      </section>

      <section className="sec sunken" aria-labelledby="h-ref">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="t-h2" id="h-ref">
              {t.ref.title}
            </h2>
            <p className="t-lead">
              <R t={t.ref.lead} />
            </p>
          </div>
          <div className="ref sec-body">
            <div className="tablewrap">
              <table className="table">
                <thead>
                  <tr>
                    {t.ref.head.map((h) => (
                      <th scope="col" key={h}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {t.ref.rows.map(([cmd, tier, does]) => (
                    <tr key={cmd}>
                      <th scope="row">
                        <code>{wholeFlags(cmd)}</code>
                      </th>
                      <td data-h={t.ref.head[1]}>
                        <span className={`tier ${tier}`}>{tier}</span>
                      </td>
                      <td data-h={t.ref.head[2]}>{does}</td>
                    </tr>
                  ))}
                  <tr className="grp">
                    <th colSpan={3} scope="colgroup">
                      {t.ref.tiersTitle}
                    </th>
                  </tr>
                  {t.ref.tiers.map(([tier, means]) => (
                    <tr key={tier}>
                      <th scope="row">
                        <span className={`tier ${tier}`}>{tier}</span>
                      </th>
                      <td colSpan={2}>
                        <R t={means} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Term
              label={t.ref.terminal}
              who={
                <>
                  <I name="terminal" />
                  Terminal
                </>
              }
              lines={BLUE_HELP}
              lang={lang}
            />
          </div>
        </div>
      </section>

      <section className="sec" id="contract" aria-labelledby="h-contract">
        <div className="wrap duo top contract">
          <div className="copy">
            <h2 className="t-h2" id="h-contract">
              {t.contract.title}
            </h2>
            <p className="t-lead">
              <R t={t.contract.lead} />
            </p>
            <Quiet cmd="COPS_AGENT=1 cops blue check" lang={lang} />
            <Ticks small items={t.contract.points.map((p, k) => [["file-json", "shield-check"][k], p])} />
          </div>
          <div className="side">
            <div className="tablewrap">
              <table className="table">
                <thead>
                  <tr>
                    {t.contract.head.map((h) => (
                      <th scope="col" key={h}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {t.contract.exits.map(([code, means]) => (
                    <tr key={code}>
                      <th scope="row">
                        <code>{code}</code>
                      </th>
                      <td>
                        <R t={means} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </SitePage>
  )
}
