import { PageHero } from "../page-hero"
import { Brand, I, Quiet, Soon } from "../parts"
import { R } from "../rich"
import { SitePage } from "../site-page"
import type { Lang } from "@/lib/site/i18n"
import { DOWNLOAD } from "@/lib/site/copy/download"
import { AFTER_INSTALL } from "@/lib/site/start"
import { INSTALL_LINE, RELEASE_URL, releaseFile } from "@/lib/addresses"
import "./inner.css"

export function DownloadPage({ lang }: { lang: Lang }) {
  const t = DOWNLOAD[lang]
  return (
    <SitePage lang={lang} page="download" className="pg-download">
      <PageHero title={t.hero.title} lead={<R t={t.hero.lead} />} scene="download" words={t.hero.words} lang={lang}>
        <div className="enter hero-install">
          <Quiet cmd={INSTALL_LINE} lang={lang} />
        </div>
      </PageHero>

      <section className="sec" aria-labelledby="h-ways">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="t-h2" id="h-ways">
              {t.ways.title}
            </h2>
          </div>
          <div className="ways sec-body">
            <article className="card way">
              <div className="top">
                <Brand name="apple" size={32} />
                <Brand name="linux-tux" size={32} />
                <h3 className="t-h3">{t.ways.unix.title}</h3>
              </div>
              <p className="t-small">
                <R t={t.ways.unix.body} />
              </p>
              <Quiet cmd="sh install.sh" lang={lang} />
            </article>
            <article className="card way">
              <div className="top">
                <Brand name="microsoft-windows-icon" size={32} />
                <h3 className="t-h3">{t.ways.windows.title}</h3>
              </div>
              <p className="t-small">
                <R t={t.ways.windows.body} />
              </p>
              <a className="btn btn-primary" href={RELEASE_URL}>
                <I name="download" />
                {t.ways.windows.open}
              </a>
            </article>
            <article className="card way">
              <div className="top">
                <Brand name="go" size={32} />
                <h3 className="t-h3">{t.ways.source.title}</h3>
              </div>
              <p className="t-small">
                <R t={t.ways.source.body} />
              </p>
              <Quiet cmd="make build" lang={lang} />
            </article>
          </div>
          <div className="later">
            <span className="t-label">{t.ways.packages}</span>
            {t.ways.managers.map((m) => (
              <span className="brandtile" key={m}>
                <span className="gl">
                  <I name="package" />
                </span>
                {m}
              </span>
            ))}
            <Soon lang={lang} />
          </div>
        </div>
      </section>

      <section className="sec sunken" aria-labelledby="h-files">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="t-h2" id="h-files">
              {t.files.title}
            </h2>
            <p className="t-lead">
              <R t={t.files.lead} />
            </p>
          </div>
          <div className="tablewrap files sec-body">
            <table className="table">
              <thead>
                <tr>
                  {t.files.head.map((h) => (
                    <th scope="col" key={h}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.files.rows.map(([sys, cpu, file]) => (
                  <tr key={file}>
                    <th scope="row">{sys}</th>
                    <td data-h={t.files.head[1]}>{cpu}</td>
                    <td data-h={t.files.head[2]}>
                      <a className="file" href={releaseFile(file)}>
                        <code>{file}</code>
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="sec" aria-labelledby="h-first">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="t-h2" id="h-first">
              {t.first.title}
            </h2>
            <p className="t-lead">
              <R t={t.first.lead} />
            </p>
          </div>
          <ol className="steps sec-body">
            {t.first.steps.map((s, k) => (
              <li key={s}>
                <span className="n" aria-hidden="true">
                  {k + 1}
                </span>
                <h3 className="t-h4">{s}</h3>
                <Quiet cmd={AFTER_INSTALL[k]} lang={lang} />
              </li>
            ))}
          </ol>
        </div>
      </section>
    </SitePage>
  )
}
