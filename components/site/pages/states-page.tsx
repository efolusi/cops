import { I } from "../parts"
import { SitePage } from "../site-page"
import { STATES } from "@/lib/site/copy/states"
import { COMMON, type Lang } from "@/lib/site/i18n"
import "./inner.css"
import "./states.css"

/**
 * The board of every control's states and every movement of the site (/states), drawn from the same classes the
 * pages use. The specimens are pictures of states, not controls: the board marks them inert, so Tab passes them
 * and nothing on it pretends to do something. The real controls are on the pages.
 */
export function StatesPage({ lang }: { lang: Lang }) {
  const t = STATES[lang].board
  const c = COMMON[lang]
  const quiet = (state: "" | "is-hover" | "copied") => (
    <div className="quiet">
      <span className="p">$</span>
      <code>cops blue check</code>
      <span className={["cpy", state === "is-hover" ? "is-hover" : ""].filter(Boolean).join(" ")} data-copied={state === "copied" ? "" : undefined}>
        <span className="idle">
          <I name="copy" />
        </span>
        <span className="done">
          <I name="check" />
        </span>
      </span>
    </div>
  )
  return (
    <SitePage lang={lang} page="states" className="pg-board">
      <section className="page-hero" aria-labelledby="h1">
        <div className="wrap">
          <h1 className="t-display" id="h1">
            {t.title}
          </h1>
          <p className="t-lead">{t.lead}</p>
        </div>
      </section>
      <section className="sec" aria-labelledby="h-states">
        <div className="wrap">
          <h2 className="t-h2" id="h-states">
            {t.controls}
          </h2>
          <div className="board sec-body" inert>
            <div className="card wide">
              <h3 className="t-h4">{t.buttons}</h3>
              <div className="row">
                {(
                  [
                    ["", t.rest],
                    ["is-hover", t.hoverInk],
                    ["is-press", t.pressed],
                    ["is-focus", t.focus],
                  ] as const
                ).map(([s, label]) => (
                  <div className="st" key={label}>
                    <span className={`btn btn-primary ${s}`}>
                      <I name="download" />
                      {c.downloadCops}
                    </span>
                    <span className="t-label">{label}</span>
                  </div>
                ))}
              </div>
              <div className="row">
                {(
                  [
                    ["", t.rest],
                    ["is-hover", t.hoverBorder],
                    ["is-press", t.pressedShort],
                  ] as const
                ).map(([s, label]) => (
                  <div className="st" key={label}>
                    <span className={`btn btn-secondary ${s}`}>
                      <I name="terminal" />
                      {STATES_SEE[lang]}
                    </span>
                    <span className="t-label">{label}</span>
                  </div>
                ))}
                <div className="st">
                  <span className="btn btn-m btn-secondary">
                    <I name="github" />
                    {c.github}
                  </span>
                  <span className="t-label">{t.sizeM}</span>
                </div>
                <div className="st">
                  <span className="btn btn-m btn-primary">
                    <I name="download" />
                    {c.download}
                  </span>
                  <span className="t-label">{t.sizeM}</span>
                </div>
              </div>
            </div>
            <div className="card">
              <h3 className="t-h4">{t.copyTitle}</h3>
              <div className="st">
                {quiet("")}
                <span className="t-label">{t.rest}</span>
              </div>
              <div className="st">
                {quiet("is-hover")}
                <span className="t-label">{t.hover}</span>
              </div>
              <div className="st">
                {quiet("copied")}
                <span className="t-label">{t.copiedNote}</span>
              </div>
            </div>
            <div className="card">
              <h3 className="t-h4">{t.cardsTitle}</h3>
              <div className="row">
                <div className="st">
                  <div className="demo-card">
                    <b>{t.linked}</b>
                    <p className="t-small">{t.rest}</p>
                  </div>
                </div>
                <div className="st">
                  <div className="demo-card is-hover">
                    <b>{t.linked}</b>
                    <p className="t-small">{t.lift}</p>
                  </div>
                </div>
              </div>
              <div className="row">
                <span className="badge badge-soon">{c.soon}</span>
                <span className="badge badge-ready">
                  <I name="check" size={12} />
                  {t.available}
                </span>
                <span className="badge badge-accent">{c.sample}</span>
                <span className="badge badge-blue">cops blue check</span>
                <span className="badge badge-red">cops red check</span>
              </div>
              <div className="row">
                <span className="icon-btn theme-btn" aria-pressed="false">
                  <span className="sun">
                    <I name="sun" />
                  </span>
                  <span className="moon">
                    <I name="moon" />
                  </span>
                </span>
                <span className="icon-btn theme-btn" aria-pressed="true">
                  <span className="sun">
                    <I name="sun" />
                  </span>
                  <span className="moon">
                    <I name="moon" />
                  </span>
                </span>
                <span className="pause" aria-pressed="false">
                  <span className="pz">
                    <I name="pause" />
                  </span>
                  <span className="play">
                    <I name="play" />
                  </span>
                  {c.pause}
                </span>
                <span className="pause" aria-pressed="true">
                  <span className="pz">
                    <I name="pause" />
                  </span>
                  <span className="play">
                    <I name="play" />
                  </span>
                  {c.pause}
                </span>
              </div>
            </div>
            <div className="card wide">
              <h3 className="t-h4">{t.faqTitle}</h3>
              <div className="faq">
                <details>
                  <summary>
                    {t.q1}
                    <span className="tw">
                      <I name="chevron-down" />
                    </span>
                  </summary>
                  <p className="t-body">{t.a1}</p>
                </details>
                <details open>
                  <summary>
                    {t.q2}
                    <span className="tw">
                      <I name="chevron-down" />
                    </span>
                  </summary>
                  <p className="t-body">{t.a2}</p>
                </details>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="sec sunken" aria-labelledby="h-motion">
        <div className="wrap">
          <h2 className="t-h2" id="h-motion">
            {t.motion}
          </h2>
          <div className="tablewrap motion stack-table sec-body">
            <table className="table">
              <thead>
                <tr>
                  {t.head.map((h) => (
                    <th scope="col" key={h}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.rows.map(([m, what, dur, red]) => (
                  <tr key={m}>
                    <th scope="row">{m}</th>
                    <td data-h={t.head[1]}>{what}</td>
                    <td data-h={t.head[2]}>{dur}</td>
                    <td data-h={t.head[3]}>{red}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </SitePage>
  )
}

const STATES_SEE: Record<Lang, string> = { en: "See a real check", id: "Lihat pemeriksaan nyata" }
