import { PageHero } from "../page-hero"
import { Brand, I, Quiet, Ticks } from "../parts"
import { R } from "../rich"
import { SitePage } from "../site-page"
import { Term } from "../terminal"
import { AGENT_RED_SHORT, RED_QUESTION } from "@/lib/site/output"
import type { Lang } from "@/lib/site/i18n"
import { SECURITY } from "@/lib/site/copy/security"
import "./inner.css"

const RULE_ICONS = ["eye-off", "circle-alert", "lock", "shield-check"]

export function SecurityPage({ lang }: { lang: Lang }) {
  const t = SECURITY[lang]
  return (
    <SitePage lang={lang} page="security" className="pg-security">
      <PageHero title={t.hero.title} lead={t.hero.lead} scene="machine" words={t.hero.words} lang={lang} />

      <section className="sec" aria-labelledby="h-rules">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="t-h2" id="h-rules">
              {t.rules.title}
            </h2>
          </div>
          <div className="rules4 sec-body">
            {t.rules.items.map(([h, p], k) => (
              <article className="card" key={h}>
                <span className={k === 3 ? "disc red" : "disc"}>
                  <I name={RULE_ICONS[k]} size={24} />
                </span>
                <h3 className="t-h4">{h}</h3>
                <p className="t-small">
                  <R t={p} />
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sec sunken" aria-labelledby="h-red">
        <div className="wrap duo">
          <div className="copy">
            <h2 className="t-h2" id="h-red">
              {t.red.title}
            </h2>
            <p className="t-lead">
              <R t={t.red.lead} />
            </p>
            <Ticks items={t.red.points.map((p, k) => [["network", "globe", "lock", "bot"][k], <R key={k} t={p} />])} />
            <p className="t-small">
              <R t={t.red.note} />
            </p>
          </div>
          <div className="side">
            <Term
              label={t.red.question}
              who={
                <>
                  <I name="terminal" />
                  Terminal
                </>
              }
              lines={RED_QUESTION}
              lang={lang}
              caret
            />
            <Term
              label={t.red.agent}
              who={
                <>
                  <Brand name="claude" size={16} />
                  Claude Code
                </>
              }
              tag="exit 6"
              lines={AGENT_RED_SHORT}
              lang={lang}
            />
          </div>
        </div>
        <div className="wrap" id="ports">
          <div className="sec-head sec-body">
            <h3 className="t-h3">{t.red.ports.title}</h3>
            <p className="t-lead">
              <R t={t.red.ports.lead} />
            </p>
          </div>
          <div className="tablewrap sec-body">
            <table className="table">
              <thead>
                <tr>
                  {t.red.ports.head.map((h) => (
                    <th scope="col" key={h}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.red.ports.rows.map(([port, service, sent]) => (
                  <tr key={port}>
                    <th scope="row">{port}</th>
                    <td data-h={t.red.ports.head[1]}>{service}</td>
                    <td data-h={t.red.ports.head[2]}>
                      <R t={sent} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="sec" aria-labelledby="h-dl">
        <div className="wrap duo">
          <div className="copy">
            <h2 className="t-h2" id="h-dl">
              {t.download.title}
            </h2>
            <p className="t-lead">{t.download.lead}</p>
            <Ticks items={t.download.points.map((p, k) => [["badge-check", "fingerprint", "refresh-cw"][k], <R key={k} t={p} />])} />
          </div>
          <div className="side">
            <Quiet cmd="shasum -a 256 --ignore-missing -c checksums.txt" lang={lang} />
            <Quiet cmd="gh attestation verify cops_linux_amd64.tar.gz --repo sgnd/cops --signer-workflow sgnd/cops/.github/workflows/release.yml" lang={lang} />
          </div>
        </div>
      </section>

      <section className="sec sunken" aria-labelledby="h-data">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="t-h2" id="h-data">
              {t.data.title}
            </h2>
            <p className="t-lead">
              <R t={t.data.lead} />
            </p>
          </div>
          <div className="tablewrap data sec-body">
            <table className="table">
              <thead>
                <tr>
                  {t.data.head.map((h) => (
                    <th scope="col" key={h}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.data.rows.map(([what, from, licence]) => (
                  <tr key={from}>
                    <th scope="row">{what}</th>
                    <td data-h={t.data.head[1]}>{from}</td>
                    <td data-h={t.data.head[2]}>{licence}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="sec" id="limits" aria-labelledby="h-limits">
        <div className="wrap duo wide top">
          <div className="copy">
            <h2 className="t-h2" id="h-limits">
              {t.limits.title}
            </h2>
            <p className="t-lead">{t.limits.lead}</p>
            <Ticks no items={t.limits.items.map((p) => ["x", p])} />
          </div>
          <div className="side">
            <div className="tablewrap">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col" colSpan={2}>
                      {t.limits.report}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {t.limits.rows.map(([k, v]) => (
                    <tr key={k}>
                      <th scope="row">{k}</th>
                      <td>{v}</td>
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
