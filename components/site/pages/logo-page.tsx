import { Mark } from "../parts"
import { R } from "../rich"
import { SitePage } from "../site-page"
import type { Lang } from "@/lib/site/i18n"
import { LOGO } from "@/lib/site/copy/logo"
import "./inner.css"

const SIZES = [16, 24, 32, 48, 64, 128]

export function LogoPage({ lang }: { lang: Lang }) {
  const t = LOGO[lang]
  return (
    <SitePage lang={lang} page="logo" className="pg-logo">
      <section className="page-hero" aria-labelledby="h1">
        <div className="wrap">
          <h1 className="t-display" id="h1">
            {t.hero.title}
          </h1>
          <p className="t-lead">
            <R t={t.hero.lead} />
          </p>
        </div>
      </section>
      <section className="sec" aria-labelledby="h-sheet">
        <div className="wrap">
          <h2 className="t-h2" id="h-sheet">
            {t.sheet.title}
          </h2>
          <div className="sheet sec-body">
            <div className="card big">
              <span className="clear">
                <Mark size={200} />
              </span>
              <p className="t-small">{t.sheet.clear}</p>
            </div>
            <div className="card lock">
              <div className="row">
                <span className="mark">
                  <Mark size={72} />
                </span>
                Cops
              </div>
              <p className="t-small">{t.sheet.lockup}</p>
            </div>
            <div className="card sizes">
              {SIZES.map((s) => (
                <div key={s}>
                  <Mark size={s} />
                  <span className="t-label">{s}</span>
                </div>
              ))}
            </div>
            <div className="tiles">
              {t.sheet.grounds.map((g, k) => (
                <div className={`tile t${k + 1}`} key={g} role="img" aria-label={`Cops, ${g}`}>
                  <Mark size={56} />
                  Cops
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </SitePage>
  )
}
