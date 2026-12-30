import { I, Mark } from "./parts"
import { COMMERCIAL_LICENSE_URL, HELP_MAIL, NEW_ISSUE_URL, PLAN_URL, RELEASES_URL, REPO_URL, SECURITY_URL, SIBLINGS } from "@/lib/addresses"
import { LOGO } from "@/lib/site/copy/logo"
import { COMMON, pathOf, type Lang, type Page } from "@/lib/site/i18n"

/** The footer of every page: the name and what Cops is, four columns of links (the last ends with this page in the other language), the legal line. */
export function SiteFooter({ lang, page }: { lang: Lang; page: Page | null }) {
  const t = COMMON[lang]
  const other: Lang = lang === "en" ? "id" : "en"
  const f = t.footer
  return (
    <footer className="site-footer closing">
      <div className="wrap">
        <div className="foot-top">
          <div className="foot-brand">
            <a className="logo" href={pathOf(lang, "index")} aria-label={t.home}>
              <span className="mark">
                <Mark size={28} />
              </span>
              Cops
            </a>
            <p className="t-small">{f.tagline}</p>
            <p className="t-small family">
              {f.family} <a href={SIBLINGS.komando}>Komando</a> {f.and} <a href={SIBLINGS.zoyya}>Zoyya</a>
            </p>
          </div>
          <div className="foot-col">
            <b>{f.product}</b>
            <a href={pathOf(lang, "index")}>{f.overview}</a>
            <a href={pathOf(lang, "pricing")}>{t.nav.pricing}</a>
            <a href={pathOf(lang, "compare")}>{t.nav.compare}</a>
            <a href={pathOf(lang, "download")}>{t.download}</a>
          </div>
          <div className="foot-col">
            <b>{f.trust}</b>
            <a href={pathOf(lang, "security")}>{t.nav.security}</a>
            <a href={pathOf(lang, "security", "limits")}>{f.limits}</a>
            <a href={SECURITY_URL}>{f.report}</a>
          </div>
          <div className="foot-col">
            <b>{f.docs}</b>
            <a href={pathOf(lang, "docs")}>{f.start}</a>
            <a href={pathOf(lang, "docs", "contract")}>{f.agents}</a>
            <a href={PLAN_URL}>{f.roadmap}</a>
            <a href={NEW_ISSUE_URL}>{f.issue}</a>
            <a href={`mailto:${HELP_MAIL}`}>{f.mail}</a>
          </div>
          <div className="foot-col">
            <b>{f.project}</b>
            <a href={REPO_URL}>{t.source}</a>
            <a href={RELEASES_URL}>{f.releases}</a>
            <a href={COMMERCIAL_LICENSE_URL}>{f.licence}</a>
            <a href={pathOf(lang, "logo")}>{LOGO[lang].meta.title}</a>
            <a href={pathOf(other, page ?? "index")} hrefLang={other} lang={other}>
              {t.otherLang.tip}
            </a>
          </div>
        </div>
        <div className="foot-bottom">
          <span className="t-small">
            {f.rights}
          </span>
          <a className="btn btn-m btn-secondary" href={REPO_URL}>
            <I name="star" />
            {f.star}
          </a>
        </div>
      </div>
    </footer>
  )
}
