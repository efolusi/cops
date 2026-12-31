import { R } from "../rich"
import { Scene } from "../scene"
import { SitePage } from "../site-page"
import { Term } from "../terminal"
import { WordHighlight } from "../word-highlight"
import { Brand, BrandTile, GlyphTile, I, Quiet, Soon, Ticks, type BrandName } from "../parts"
import { paidParts } from "@/lib/site/copy/pricing"
import { AGENT_BLUE, AGENT_RED, BLUE_CHECK, SCHEMA_COMING_SOON } from "@/lib/site/output"
import { COMMON, pathOf, type Lang } from "@/lib/site/i18n"
import { INDEX } from "@/lib/site/copy/index"
import { AFTER_INSTALL } from "@/lib/site/start"
import { INSTALL_LINE } from "@/lib/addresses"
import "./index.css"

const BLUE_READS: BrandName[] = ["go", "npm", "pnpm", "yarn", "maven", "python", "composer", "rust", "docker", "github-actions", "gitlab"]
const ADV_ICONS = ["database", "triangle-alert", "chart-line"]
const RED_LOGIN: BrandName[] = ["docker", "redis", "kong", "prometheus", "kafka", "elasticsearch", "mongodb", "kubernetes"]
const RED_REACH: BrandName[] = ["etcd", "mysql", "postgres", "rabbitmq", "grafana", "argo", "sonarqube"]
const RED_GLYPHS: [string, string][] = [
  ["Keycloak", "key-round"],
  ["Portainer", "layers"],
  ["MinIO", "hard-drive"],
]
const NOTE_ICONS = ["file-text", "ban", "shield-check"]
const RULE_ICONS = ["key-round", "triangle-alert", "circle-alert", "zap", "x", "eye-off", "skip-forward"]
/** One icon per paid part, in the order of paidParts (lib/site/copy/pricing.ts). */
const PART_ICONS = ["clock", "trending-up", "bot", "globe", "users", "user", "smartphone", "file-text"]
const LANE_ICONS = [
  ["key", "globe", "git-branch"],
  ["server", "activity", "globe"],
  ["file-text", "code", "bot"],
]
/** The six findings of the real run (lib/site/output.ts), as the hero's answer names them. */
const HERO_FINDINGS: [string, string][] = [
  ["critical", "ci.yml:9"],
  ["high", "Dockerfile:4"],
  ["high", "settings.ini:2"],
]

export function IndexPage({ lang }: { lang: Lang }) {
  const t = INDEX[lang]
  const c = COMMON[lang]
  return (
    <SitePage lang={lang} page="index" className="pg-index">
      <section className="hero" data-enter="" aria-labelledby="h1">
        <div className="wrap split">
          <div className="l hero-text">
            <h1 className="t-display enter" id="h1">
              {t.hero.title}
            </h1>
            <p className="t-lead enter">{t.hero.lead}</p>
            <div className="actions enter">
              <a className="btn btn-primary" href={pathOf(lang, "download")}>
                <I name="download" />
                {c.downloadCops}
              </a>
              <a className="btn btn-secondary" href="#check">
                <I name="terminal" />
                {t.hero.seeCheck}
              </a>
            </div>
            <div className="enter">
              <Quiet cmd={INSTALL_LINE} lang={lang} />
            </div>
            <ul className="factchips facts enter">
              {t.hero.facts.map((f, k) => (
                <li key={f}>
                  <I name={["badge-check", "github", "lock"][k]} />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="r stage">
            <Scene name="hero" lang={lang} className="world" />
            <div className="float f-agent">
              <div className="who">
                <Brand name="claude" size={20} />
                Claude Code
              </div>
              <p>{t.hero.agent}</p>
              <code>cops blue check</code>
            </div>
            <div className="float f-gate" role="group" aria-label={t.hero.answerLabel}>
              <div className="res">
                <I name="circle-alert" />
                blue team: FAILED
                <span className="code">exit 9</span>
              </div>
              <div className="chips">
                <span className="badge badge-red">{t.hero.counts[0]}</span>
                <span className="badge badge-warn">{t.hero.counts[1]}</span>
                <span className="badge badge-accent solid">{t.hero.counts[2]}</span>
              </div>
              <ul>
                {HERO_FINDINGS.map(([sev, at]) => (
                  <li key={at}>
                    <b className={`sev-${sev}`}>{sev}</b>
                    <span>{at}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" id="reads" aria-labelledby="h-reads">
        <div className="wrap">
          <div className="split">
            <div className="l">
              <h2 className="t-h2" id="h-reads">
                {t.reads.title}
              </h2>
              <p className="t-lead">{t.reads.lead}</p>
            </div>
            <div className="r">
              <Scene
                name="reads"
                lang={lang}
                className="reads-art"
                words={["go.mod", "package-lock.json", "pnpm-lock.yaml", "yarn.lock", "pom.xml", "requirements.txt", "composer.lock", "Cargo.lock", "Dockerfile", ".gitlab-ci.yml", "ci.yml", "settings.ini"]}
              />
            </div>
          </div>
          <div className="reads">
            <div className="group">
              <div className="gh">
                <span className="disc">
                  <I name="scan" size={24} />
                </span>
                <h3 className="t-h3">{t.reads.blueTitle}</h3>
                <span className="badge badge-blue">cops blue check</span>
              </div>
              <div className="tiles">
                {BLUE_READS.map((b) => (
                  <BrandTile key={b} name={b} />
                ))}
              </div>
              <p className="sub">{t.reads.advisories}</p>
              <div className="tiles">
                {t.reads.adv.map((a, k) => (
                  <GlyphTile key={a} label={a} icon={ADV_ICONS[k]} />
                ))}
              </div>
            </div>
            <div className="group">
              <div className="gh">
                <span className="disc red">
                  <I name="radio-tower" size={24} />
                </span>
                <h3 className="t-h3">{t.reads.redTitle}</h3>
                <span className="badge badge-red">cops red check</span>
              </div>
              <div className="tiles">
                {RED_LOGIN.map((b) => (
                  <BrandTile key={b} name={b} />
                ))}
              </div>
              <p className="sub">{t.reads.reachable}</p>
              <div className="tiles">
                {RED_REACH.map((b) => (
                  <BrandTile key={b} name={b} />
                ))}
                {RED_GLYPHS.map(([label, icon]) => (
                  <GlyphTile key={label} label={label} icon={icon} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec band" id="check" aria-labelledby="h-check">
        <div className="wrap split">
          <div className="l">
            <h2 className="t-h2" id="h-check">
              {t.check.title}
            </h2>
            <p className="t-lead">{t.check.lead}</p>
            <div className="notes">
              {t.check.notes.map(([h, p], k) => (
                <div className="note" key={h}>
                  <span className={k === 1 ? "disc r" : "disc"}>
                    <I name={NOTE_ICONS[k]} size={20} />
                  </span>
                  <div>
                    <h3 className="t-h4">{h}</h3>
                    <p className="t-small">
                      <R t={p} />
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <Term
            className="r"
            label={t.check.terminal}
            who={
              <>
                <I name="terminal" />
                ~/shop
              </>
            }
            copy="cops blue check"
            lines={BLUE_CHECK}
            lang={lang}
          />
        </div>
      </section>

      <section className="sec" id="teams" aria-labelledby="h-teams">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="t-h2" id="h-teams">
              {t.teams.title}
            </h2>
            <p className="t-lead">{t.teams.lead}</p>
          </div>
          <div className="teams sec-body">
            <article className="card team blue">
              <div className="pic">
                <Scene name="blue" lang={lang} words={t.teams.blue.words} />
              </div>
              <div className="in">
                <div className="th">
                  <span className="disc">
                    <I name="scan" size={24} />
                  </span>
                  <h3 className="t-h3">{t.teams.blue.title}</h3>
                </div>
                <Ticks small items={t.teams.blue.points.map((p, k) => [["key-round", "package", "file-text"][k], <R key={k} t={p} />])} />
                <dl>
                  <dt>{t.teams.touchesLabel}</dt>
                  <dd>{t.teams.blue.touches}</dd>
                  <dt>{t.teams.whoLabel}</dt>
                  <dd>{t.teams.blue.who}</dd>
                </dl>
                <div className="cmd">
                  <Quiet cmd="cops blue check --history" lang={lang} />
                </div>
              </div>
            </article>
            <article className="card team red">
              <div className="pic">
                <Scene name="red" lang={lang} words={t.teams.red.words} />
                <div className="float f-person">
                  <div className="who">
                    <I name="user" />
                    {t.teams.red.person}
                  </div>
                  <code>
                    Type the host name to go on: <span className="m">staging.example.com</span>
                  </code>
                </div>
              </div>
              <div className="in">
                <div className="th">
                  <span className="disc red">
                    <I name="radio-tower" size={24} />
                  </span>
                  <h3 className="t-h3">{t.teams.red.title}</h3>
                </div>
                <Ticks small items={t.teams.red.points.map((p, k) => [["network", "server", "globe", "lock"][k], <R key={k} t={p} />])} />
                <dl>
                  <dt>{t.teams.touchesLabel}</dt>
                  <dd>{t.teams.red.touches}</dd>
                  <dt>{t.teams.whoLabel}</dt>
                  <dd>
                    <R t={t.teams.red.who} />
                  </dd>
                </dl>
                <div className="cmd">
                  <Quiet cmd="cops red check staging.example.com" lang={lang} />
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="statement" id="limits" aria-labelledby="h-limits">
        <div className="wrap">
          <h2 className="t-label" id="h-limits">
            <I name="ban" />
            {t.limits.label}
          </h2>
          <WordHighlight sentence={t.limits.statement} />
          <a className="stmt-link" href={pathOf(lang, "security")}>
            {t.limits.link}
            <I name="arrow-right" size={20} />
          </a>
        </div>
      </section>

      <section className="sec sunken" id="agents" aria-labelledby="h-agents">
        <div className="wrap split">
          <div className="l">
            <h2 className="t-h2" id="h-agents">
              {t.agents.title}
            </h2>
            <p className="t-lead">{t.agents.lead}</p>
            <ul className="rows">
              {t.agents.points.map((p, k) => (
                <li key={k}>
                  <I name={["file-json", "user", "shield-check"][k]} size={20} />
                  <span>
                    <R t={p} />
                  </span>
                </li>
              ))}
            </ul>
            <div>
              <p className="t-label works">{t.agents.works}</p>
              <div className="agent-row">
                <BrandTile name="claude" />
                <BrandTile name="openai" />
                <BrandTile name="cursor" />
              </div>
            </div>
          </div>
          <div className="r stack">
            <Term
              label={t.agents.blueTerm}
              who={
                <>
                  <Brand name="claude" size={16} />
                  Claude Code
                </>
              }
              tag="exit 9"
              lines={AGENT_BLUE}
              lang={lang}
            />
            <Term
              label={t.agents.redTerm}
              who={
                <>
                  <Brand name="claude" size={16} />
                  Claude Code
                </>
              }
              tag="exit 6"
              lines={AGENT_RED}
              lang={lang}
            />
          </div>
        </div>
      </section>

      <section className="sec" id="gate" aria-labelledby="h-gate">
        <div className="wrap split">
          <div className="l">
            <h2 className="t-h2" id="h-gate">
              {t.gate.title}
            </h2>
            <p className="t-lead">{t.gate.lead}</p>
            <ul className="rule-list">
              {t.gate.rules.map(([rule, what], k) => (
                <li key={rule}>
                  <I name={RULE_ICONS[k]} size={20} />
                  <span>
                    <code>{rule}</code>
                    <span>{what}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="exits">
              {t.gate.exits.map(([code, what]) => (
                <span key={code}>
                  <b>{code}</b> {what}
                </span>
              ))}
            </div>
          </div>
          <div className="r">
            <Scene name="gate" lang={lang} className="gate-art" />
          </div>
        </div>
      </section>

      <section className="sec sunken" id="product" aria-labelledby="h-product">
        <div className="wrap">
          <div className="split stretch">
            <div className="l">
              <h2 className="t-h2" id="h-product">
                {t.product.title}
              </h2>
              <p className="t-lead">{t.product.lead}</p>
              <article className="card part cli-card">
                <div className="top">
                  <span className="disc ink">
                    <I name="terminal" size={24} />
                  </span>
                  <span className="badge badge-ready">
                    <I name="check" size={12} />
                    {t.product.cli.badge}
                  </span>
                </div>
                <h3 className="t-h3">{t.product.cli.title}</h3>
                <Ticks small items={t.product.cli.points.map((p) => ["check", p])} />
              </article>
            </div>
            <div className="r suite-art">
              <Scene name="suite" lang={lang} />
            </div>
          </div>
          <div className="parts">
            {paidParts(lang).map(([h, p], k) => (
              <article className="card part" key={h}>
                <div className="top">
                  <span className="disc">
                    <I name={PART_ICONS[k]} size={24} />
                  </span>
                  <Soon lang={lang} />
                </div>
                <h3 className="t-h4">{h}</h3>
                <p className="t-small">{p}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" id="next" aria-labelledby="h-next">
        <div className="wrap">
          <div className="split">
            <div className="l">
              <h2 className="t-h2" id="h-next">
                {t.next.title}
              </h2>
              <p className="t-lead">{t.next.lead}</p>
            </div>
            <Term
              className="r"
              label={t.next.terminal}
              who={
                <>
                  <I name="terminal" />
                  Terminal
                </>
              }
              lines={SCHEMA_COMING_SOON}
              lang={lang}
            />
          </div>
          <div className="next">
            {t.next.lanes.map((lane, j) => (
              <div className="lane" key={lane.title}>
                <h3 className="t-h4">{lane.title}</h3>
                <ul>
                  {lane.items.map(([h, p], k) => (
                    <li key={h}>
                      <I name={LANE_ICONS[j][k]} size={20} />
                      <span>
                        <b>{h}</b>
                        {p}
                        <Soon lang={lang} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec sunken" id="faq" aria-labelledby="h-faq">
        <div className="wrap">
          <div className="faq-head">
            <span className="disc">
              <I name="life-buoy" size={24} />
            </span>
            <h2 className="t-h2" id="h-faq">
              {t.faq.title}
            </h2>
            <p className="t-lead">{t.faq.lead}</p>
          </div>
          <div className="faq">
            {t.faq.items.map(([q, a], k) => (
              <details key={q} open={k === 0}>
                <summary>
                  {q}
                  <span className="tw">
                    <I name="chevron-down" />
                  </span>
                </summary>
                <p className="t-body">
                  <R t={a} />
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" id="start" aria-labelledby="h-start">
        <div className="wrap split">
          <div className="l">
            <h2 className="t-h2" id="h-start">
              {t.start.title}
            </h2>
            <p className="t-lead">
              <R t={t.start.lead} />
            </p>
            <div className="actions">
              <a className="btn btn-primary" href={pathOf(lang, "download")}>
                <I name="download" />
                {c.downloadCops}
              </a>
              <a className="btn btn-secondary" href={pathOf(lang, "docs")}>
                <I name="book-open" />
                {t.start.docs}
              </a>
            </div>
            <div className="plats">
              <BrandTile name="apple" />
              <BrandTile name="linux-tux" />
              <BrandTile name="microsoft-windows-icon" />
            </div>
          </div>
          <div className="r">
            <Scene name="download" lang={lang} className="close-art" words={["cops_linux_amd64", "SHA-256 ok"]} />
            <div className="start-cmds">
              <Quiet cmd={INSTALL_LINE} lang={lang} />
              {AFTER_INSTALL.map((cmd) => (
                <Quiet cmd={cmd} lang={lang} key={cmd} />
              ))}
            </div>
          </div>
        </div>
      </section>
    </SitePage>
  )
}
