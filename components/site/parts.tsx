import { Fragment, type ReactNode } from "react"
import { Icon, type IconName } from "@efolusi/meridian/icons/Icon"
import { CopyButton } from "./copy-button"
import { MARK_PATH, MARK_VIEWBOX } from "@/components/shared/brand-mark"
import { COMMON, type Lang } from "@/lib/site/i18n"

/**
 * The small parts every page is built from: an icon, the mark, a brand logo, a command line to copy, a badge.
 * Icons are Meridian's (2.18.0, 24 px grid, drawn here with a 2 px stroke). Their box is sized by the page's
 * own sheet through the class `i`; the size given to Meridian is always on its scale, so it never sets a
 * size through the CSSOM.
 */
export function I({ name, size = 16 }: { name: string; size?: 8 | 12 | 16 | 20 | 24 | 32 }) {
  const extra = EXTRA[name]
  if (extra)
    return (
      <span data-slot="icon" className="i" aria-hidden="true">
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" focusable="false" dangerouslySetInnerHTML={{ __html: extra }} />
      </span>
    )
  // Past EXTRA, the name is a Meridian glyph name; the cast is to Meridian's IconName (every page's render is tested).
  return <Icon name={name as IconName} size={size} strokeWidth={2} className="i" />
}

/**
 * Glyphs the design uses that Meridian 2.18.0 does not have, drawn on its 24 px grid with its 2 px stroke (Lucide's
 * shapes, as Meridian's own). A Meridian gap: they move into Meridian, and out of here, in its next release.
 */
const EXTRA: Record<string, string> = {
  "git-branch": '<line x1="6" x2="6" y1="3" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
  "radio-tower":
    '<path d="M4.9 16.1C1 12.2 1 5.8 4.9 1.9"/><path d="M7.8 4.7a6.14 6.14 0 0 0-.8 7.5"/><circle cx="12" cy="9" r="2"/><path d="M16.2 4.8c2 2 2.26 5.11.8 7.47"/><path d="M19.1 1.9a9.96 9.96 0 0 1 0 14.1"/><path d="M9.5 18h5"/><path d="m8 22 4-11 4 11"/>',
  "file-json":
    '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 12a1 1 0 0 0-1 1v1a1 1 0 0 1-1 1 1 1 0 0 1 1 1v1a1 1 0 0 0 1 1"/><path d="M14 18a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1 1 1 0 0 1-1-1v-1a1 1 0 0 0-1-1"/>',
  ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
}

/** The cops mark: decorative, the word or the label next to it names it. Its own blue (.cops-mark), theme-aware. */
export function Mark({ size }: { size: number }) {
  return (
    <svg viewBox={MARK_VIEWBOX} width={size} height={size} aria-hidden="true" focusable="false">
      <path className="cops-mark" fillRule="evenodd" d={MARK_PATH} />
    </svg>
  )
}

/** Brand logos (Gil Barbara's logos, CC0, each brand's own colours), with the name a tile shows. */
export const BRAND_NAMES = {
  "github-actions": "GitHub Actions",
  gitlab: "GitLab",
  docker: "Docker",
  npm: "npm",
  pnpm: "pnpm",
  yarn: "Yarn",
  go: "Go",
  maven: "Maven",
  python: "pip",
  composer: "Composer",
  rust: "Cargo",
  redis: "Redis",
  kafka: "Kafka",
  elasticsearch: "Elasticsearch",
  mongodb: "MongoDB",
  kubernetes: "kubelet",
  prometheus: "Prometheus",
  grafana: "Grafana",
  mysql: "MySQL",
  postgres: "PostgreSQL",
  rabbitmq: "RabbitMQ",
  sonarqube: "SonarQube",
  argo: "Argo CD",
  etcd: "etcd",
  kong: "Kong",
  claude: "Claude Code",
  openai: "Codex",
  cursor: "Cursor",
  "github-icon": "GitHub",
  "linux-tux": "Linux",
  apple: "macOS",
  "microsoft-windows-icon": "Windows",
} as const
export type BrandName = keyof typeof BRAND_NAMES

/** Marks drawn in black, turned light in the dark theme. */
const INK = new Set<BrandName>(["github-icon", "apple", "openai", "cursor", "rust"])
/** Dark marks that keep their colours: they get a light plate in the dark theme. */
const PLATE = new Set<BrandName>(["kafka", "mysql", "composer", "redis"])
/** Bright marks, under 3:1 on a light tile: they get a dark plate in the light theme (test/browser/site.e2e.ts). */
const SHADE = new Set<BrandName>(["go", "kong", "mongodb", "etcd", "rabbitmq", "argo"])

export function Brand({ name, size }: { name: BrandName; size: number }) {
  const cls = ["brand-img", INK.has(name) ? "ink-mark" : PLATE.has(name) ? "plate" : SHADE.has(name) ? "shade" : ""].filter(Boolean).join(" ")
  // eslint-disable-next-line @next/next/no-img-element -- a small SVG file served as it is
  return <img src={`/brands/${name}.svg`} width={size} height={size} alt="" className={cls} />
}

export function BrandTile({ name }: { name: BrandName }) {
  return (
    <span className="brandtile">
      <Brand name={name} size={24} />
      {BRAND_NAMES[name]}
    </span>
  )
}

/** A tile for a tool that has no logo here: a Meridian glyph and the name. */
export function GlyphTile({ label, icon }: { label: string; icon: string }) {
  return (
    <span className="brandtile">
      <span className="gl">
        <I name={icon} size={16} />
      </span>
      {label}
    </span>
  )
}

/** A command on the page, with a button that copies it. */
/**
 * Render a command so a line only ever breaks at a space (between tokens) or after a "/" (inside a path), never
 * inside a token — so a flag like "--tlsv1.2" or a version "v1.0.0-rc.7" never splits at its hyphen, which the
 * browser would otherwise treat as a break opportunity. Each space-separated token is kept on one line with
 * `.nb` (white-space: nowrap); a token that holds "/" (a URL or path) may break after each "/" (a `<wbr>`), and
 * each slash-part is itself `.nb` so a hyphen inside a path part does not break either. The slash stays on the
 * end of the line it breaks after, as in a shell. None of this is part of the copied text, which comes from the
 * raw `cmd` string in CopyButton.
 */
function breakAtSlash(tok: string): ReactNode {
  const parts = tok.split("/")
  return parts.map((part, i) => (
    <Fragment key={i}>
      {part}
      {i < parts.length - 1 ? (
        <>
          /<wbr />
        </>
      ) : null}
    </Fragment>
  ))
}

/**
 * One command token: a flag ("-x" / "--xxx") is a no-break run so it never splits at its hyphen (flags are short,
 * so a no-break run never overflows the box); an "ENV=value" assignment may break after the "=" and keeps its value
 * (e.g. a version "v1.0.0-rc.7") whole; a token with a "/" (a URL) breaks only after each "/", and may break inside
 * a part as a last resort (`.quiet code` is overflow-wrap: anywhere) so a long host wraps instead of overflowing at
 * a narrow width. Everything else wraps normally.
 */
function breakToken(tok: string, key: number): ReactNode {
  if (tok.includes("/")) return <Fragment key={key}>{breakAtSlash(tok)}</Fragment>
  if (tok.startsWith("-")) return <span key={key} className="nb">{tok}</span>
  const env = /^([A-Za-z_][A-Za-z0-9_]*=)(.+)$/.exec(tok)
  if (env)
    return (
      <Fragment key={key}>
        {env[1]}
        <wbr />
        <span className="nb">{env[2]}</span>
      </Fragment>
    )
  return <Fragment key={key}>{tok}</Fragment>
}

function breakCommand(cmd: string): ReactNode {
  return cmd.split(" ").map((tok, i) => (
    <Fragment key={i}>
      {i > 0 ? " " : null}
      {breakToken(tok, i)}
    </Fragment>
  ))
}

export function Quiet({ cmd, lang }: { cmd: string; lang: Lang }) {
  return (
    <div className="quiet">
      <span className="p" aria-hidden="true">
        $
      </span>
      <code>{breakCommand(cmd)}</code>
      <CopyButton text={cmd} lang={lang} />
    </div>
  )
}

export function Soon({ lang }: { lang: Lang }) {
  return <span className="badge badge-soon">{COMMON[lang].soon}</span>
}

/** A list with a glyph on every point. */
export function Ticks({ items, small, no, className }: { items: [string, ReactNode][]; small?: boolean; no?: boolean; className?: string }) {
  const cls = ["ticks", small ? "sm" : "", no ? "no" : "", className ?? ""].filter(Boolean).join(" ")
  return (
    <ul className={cls}>
      {items.map(([icon, text], k) => (
        <li key={k}>
          <I name={icon} size={small ? 16 : 20} />
          <span>{text}</span>
        </li>
      ))}
    </ul>
  )
}
