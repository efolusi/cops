import { describe, expect, it } from "vitest"
import { INSTALL_LINE, PLAN_URL, readme } from "../lib/addresses"
import { DOCS } from "../lib/site/copy/docs"
import { DOWNLOAD } from "../lib/site/copy/download"
import { INDEX } from "../lib/site/copy/index"
import { SECURITY } from "../lib/site/copy/security"
import { COPS_VERSION, LANGS, type Lang, type Page } from "../lib/site/i18n"
import { BLUE_HELP, SCHEMA_COMING_SOON, textOf } from "../lib/site/output"
import { AFTER_INSTALL, START } from "../lib/site/start"
import { ALL_PAGES, codeTexts } from "./pages"

// What a newcomer meets first: the version, the install, the first commands, the tiers and what a red check does.
// Each test names the words that disagreed, or were missing, before it.

const htmlOf = (page: Page, lang: Lang) => ALL_PAGES.find(([p, l]) => p === page && l === lang)![2]
/** The text a reader sees, with every tag removed. */
const textIn = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
const plain = (s: string) => s.replace(/`/g, "")
/** Every string of a copy object. */
const strings = (v: unknown): string[] => (typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(strings) : [])
const START_PAGES: Page[] = ["index", "docs", "download"]

describe("the version", () => {
  it("is called a release candidate, and explained, where a page installs one, and never when it is not one", () => {
    const candidate = COPS_VERSION.includes("-rc.")
    // the final release this candidate leads to: v1.0.0 for v1.0.0-rc.8, v1.1.0 for v1.1.0-rc.1
    const final = COPS_VERSION.split("-rc.")[0]
    const remove = `${COPS_VERSION} is not a release candidate: remove START.rc (lib/site/start.ts) and its uses in index.ts, docs.ts and download.ts, and "(release candidate)" from the first fact in index.ts`
    for (const lang of LANGS) {
      if (candidate) expect(START[lang].rc.replaceAll(COPS_VERSION, "").match(/v\d+\.\d+\.\d+/g), `${lang}: the final release START.rc names`).toEqual(lang === "en" ? [final] : [final, final])
      for (const page of START_PAGES) {
        const text = textIn(htmlOf(page, lang))
        if (candidate) expect(text, `${page}/${lang}`).toContain(plain(START[lang].rc))
        else expect(text, `${page}/${lang}: ${remove}`).not.toMatch(/release candidate|kandidat rilis/i)
      }
      if (candidate) expect(INDEX[lang].hero.facts[0], lang).toMatch(/release candidate|kandidat rilis/)
    }
  })
})

describe("the first commands", () => {
  it("are the same sequence, install first, on the home, docs and download pages", () => {
    const sequence = [INSTALL_LINE, ...AFTER_INSTALL]
    for (const lang of LANGS) {
      for (const page of START_PAGES) {
        // the command lines of the page, in its order; the download page has other ways to install in between
        const shown = [...htmlOf(page, lang).matchAll(/<div class="quiet">[\s\S]*?<code>([\s\S]*?)<\/code>/g)].map((m) => textIn(m[1]))
        const at = shown.indexOf(AFTER_INSTALL[0])
        expect(shown.slice(at, at + AFTER_INSTALL.length), `${page}/${lang}`).toEqual([...AFTER_INSTALL])
        expect(shown.slice(0, at), `${page}/${lang}: the install line comes first`).toContain(sequence[0])
      }
    }
  })

  it("come with the folder that must be on PATH where the page tells how to start", () => {
    for (const lang of LANGS) for (const page of ["docs", "download"] as const) expect(textIn(htmlOf(page, lang)), `${page}/${lang}`).toContain(plain(START[lang].path))
  })

  it("say one thing about the advisory data: fetched before the first check, and again for newer data", () => {
    for (const lang of LANGS) {
      for (const page of ["docs", "download"] as const) expect(textIn(htmlOf(page, lang)), `${page}/${lang}`).toContain(plain(START[lang].data))
      expect(SECURITY[lang].data.lead, lang).toMatch(/again when you want newer data|lagi bila Anda ingin data yang lebih baru/)
      for (const s of [INDEX, DOCS, DOWNLOAD, SECURITY].flatMap((copy) => strings(copy[lang]))) expect(s, lang).not.toMatch(/fetch(es)? (it|the advisory data) once|you fetch once|unduh(nya)? (data peringatan )?sekali\b/i)
    }
  })
})

describe("the tiers", () => {
  it("are each explained in the docs table when a page prints them", () => {
    const printed = new Set([
      ...DOCS.en.ref.rows.map(([, tier]) => tier),
      ...SCHEMA_COMING_SOON.map(textOf).flatMap((l) => /^(\w+) {2,}\w/.exec(l)?.[1] ?? []),
      ...BLUE_HELP.map(textOf).flatMap((l) => /^tier: (\w+)$/.exec(l)?.[1] ?? []),
    ])
    expect(printed.size).toBeGreaterThanOrEqual(4)
    for (const lang of LANGS) {
      const explained = DOCS[lang].ref.tiers.map(([tier]) => tier)
      for (const tier of printed) expect(explained, lang).toContain(tier)
      // the docs send the reader to `cops schema`, which prints more than the table (test/cli-contract.test.ts)
      expect(DOCS[lang].ref.lead, lang).toMatch(/every command that works|setiap perintah yang berfungsi/)
      for (const [tier, means] of DOCS[lang].ref.tiers) expect(textIn(htmlOf("docs", lang)), `${tier}/${lang}`).toContain(plain(means))
    }
  })
})

describe("a red check of another host", () => {
  // internal/engine/exposure/probe.go of sgnd/cops at COPS_VERSION, in its order.
  // Each port: the services looked for, then what is sent, as code, or in words (English, Indonesian).
  const PORTS: [number, string[], string | [string, string]][] = [
    [2375, ["Docker"], "GET /version"],
    [2376, ["Docker", "TLS"], "GET /version"],
    [2379, ["etcd"], "GET /version"],
    [3000, ["Grafana"], "GET /api/health"],
    [3306, ["MySQL", "MariaDB"], ["Nothing: the server speaks first", "Tidak ada: server berbicara lebih dulu"]],
    [5432, ["PostgreSQL"], ["The question whether it speaks TLS", "Pertanyaan apakah server memakai TLS"]],
    [5672, ["RabbitMQ", "AMQP"], ["The AMQP version Cops speaks", "Versi AMQP yang dipakai Cops"]],
    [6379, ["Redis", "Valkey"], "PING"],
    [8001, ["Kong"], "GET /"],
    [8080, ["Argo CD", "Keycloak"], "GET /realms/master"],
    [9000, ["Portainer", "SonarQube", "MinIO"], "GET /"],
    [9090, ["Prometheus"], "GET /api/v1/status/buildinfo"],
    [9092, ["Kafka"], ["A metadata request that names no topic", "Permintaan metadata tanpa nama topik"]],
    [9200, ["Elasticsearch", "OpenSearch"], "GET /"],
    [9443, ["Portainer", "TLS"], "GET /"],
    [10250, ["kubelet", "TLS"], "GET /healthz/syncloop"],
    [15672, ["RabbitMQ"], "GET /"],
    [27017, ["MongoDB"], "hostInfo"],
  ]

  it("lists every port, its services and what it is sent, the same in both languages", () => {
    expect(PORTS).toHaveLength(18)
    for (const lang of LANGS) {
      const { rows } = SECURITY[lang].red.ports
      expect(rows.map(([port]) => Number(port)), lang).toEqual(PORTS.map(([port]) => port))
      const codes = codeTexts(htmlOf("security", lang))
      PORTS.forEach(([port, services, sends], k) => {
        const [, service, sent] = rows[k]
        for (const s of services) expect(service, `${port}/${lang}`).toContain(s)
        if (typeof sends === "string") {
          expect(/`([^`]+)`/.exec(sent)?.[1], `${port}/${lang}`).toBe(sends)
          expect(codes, `${port}/${lang}`).toContain(sends)
        } else expect(sent, `${port}/${lang}`).toBe(sends[lang === "en" ? 0 : 1])
      })
    }
  })

  it("says that port 443 is asked too, at the first address only, and that Cops names itself", () => {
    for (const lang of LANGS) {
      const { points, ports } = SECURITY[lang].red
      expect(points[1], lang).toContain("443")
      expect(INDEX[lang].faq.items[3][1], lang).toContain("443")
      expect(ports.lead, lang).toMatch(/Port 443 [^.]*(first address only|hanya di alamat pertama)[^.]*`GET \/`/)
      expect(ports.lead, lang).toMatch(/Kafka [^.]*`cops`/)
    }
  })

  it("says that an active check needs a saved permission marked for it", () => {
    for (const lang of LANGS) expect(SECURITY[lang].red.lead, lang).toMatch(/`--mode active`\) (always needs a saved permission|selalu perlu izin tersimpan)[^.]*`--active`/)
  })

  it("names both ways to allow it, and the saved permission wherever NEEDS_PERSON is an agent's answer", () => {
    for (const lang of LANGS) {
      expect(SECURITY[lang].red.lead).toContain("`cops red grant add HOST`")
      expect(SECURITY[lang].red.lead).toMatch(/types the host name|mengetik nama host/)
      const agent = [INDEX[lang].teams.red.who, INDEX[lang].agents.lead, INDEX[lang].faq.items[2][1], SECURITY[lang].red.points[3]]
      for (const s of agent) expect(s, lang).toMatch(/permission|izin/)
    }
  })
})

describe("the words of these pages", () => {
  it("say on the Indonesian pages that the README, the guides and the release page are in English", () => {
    const cards = [...htmlOf("docs", "id").matchAll(/<a class="card" href="([^"]+)">([\s\S]*?)<\/a>/g)]
    expect(cards.map(([, href]) => href)).toEqual([...DOCS.id.guides.items.map(([anchor]) => readme(anchor)), PLAN_URL])
    for (const [, href, body] of cards) expect(textIn(body), href).toContain("(bahasa Inggris)")
    expect(DOCS.id.hero.lead).toContain("berbahasa Inggris")
    expect(DOWNLOAD.id.ways.windows.body).toContain("berbahasa Inggris")
  })

  it("name no left or right side, which a narrow screen does not have", () => {
    for (const copy of [INDEX, DOCS, DOWNLOAD, SECURITY]) for (const s of strings(copy)) expect(s).not.toMatch(/\b(on the|the) (left|right)\b|\b(sebelah|kolom) (kiri|kanan)\b/i)
  })

  it("write the product name with a capital, outside code, addresses and terminal labels", () => {
    for (const copy of [INDEX, DOCS, DOWNLOAD, SECURITY]) {
      for (const s of strings(copy)) {
        const prose = s.replace(/`[^`]*`/g, "").replace(/sgnd\/cops|~\/\.cops|\bcops[_.-]\w+|\bcops (blue|red|update|schema|--help)|^cops version$/g, "")
        expect(prose, s).not.toMatch(/\bcops\b/)
      }
    }
  })
})
