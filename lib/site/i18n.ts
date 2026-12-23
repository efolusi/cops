/**
 * The two languages of the site, its pages and their addresses, and the words every page shares (header,
 * footer, buttons). The text of each page is in lib/site/copy/<page>.ts.
 *
 * COPY RULE: every claim on a page is true of the release of the command line named by COPS_VERSION
 * (lib/site/version.ts); the PR that changes a claim names the file and line of sgnd/cops it comes from. What is not built yet carries "Coming soon" and is
 * drawn so it is not mistaken for a part that ships.
 *
 * Backticks in a string render as inline code and **double stars** as strong (components/site/rich.tsx).
 */

export type Lang = "en" | "id"
export const LANGS: readonly Lang[] = ["en", "id"]

export { COPS_VERSION } from "./version"

export type Page = "index" | "security" | "compare" | "pricing" | "docs" | "download" | "logo" | "states"
/** The pages a visitor reads, in the sitemap. The board of states (/states) is for the people who build the site. */
export const PAGES: readonly Page[] = ["index", "security", "compare", "pricing", "docs", "download", "logo"]

const SLUG: Record<Page, string> = {
  index: "",
  security: "security",
  compare: "compare",
  pricing: "pricing",
  docs: "docs",
  download: "download",
  logo: "logo",
  states: "states",
}

/** The address of a page in a language: "/" and "/id" for the home page, "/security" and "/id/security" for the others. */
export function pathOf(lang: Lang, page: Page, hash = ""): string {
  const base = lang === "en" ? "" : "/id"
  const slug = SLUG[page]
  const path = slug ? `${base}/${slug}` : base || "/"
  return hash ? `${path}#${hash}` : path
}

/** The language a social card or a share uses. */
export const OG_LOCALE: Record<Lang, string> = { en: "en_US", id: "id_ID" }

const EN = {
    skip: "Skip to content",
    home: "cops home",
    nav: { label: "Main", index: "Product", pricing: "Pricing", compare: "Compare", security: "Security", docs: "Docs" },
    github: "GitHub",
    download: "Download",
    downloadCops: "Download cops",
    source: "Source on GitHub",
    menu: "Menu",
    toDark: "Dark theme",
    toLight: "Light theme",
    otherLang: { label: "Bahasa Indonesia" },
    copy: "Copy the command",
    copied: "Copied",
    copiedStatus: "Copied to the clipboard",
    copyFailed: "Could not copy. Select the command and copy it by hand.",
    notCopied: "Not copied",
    pause: "Pause motion",
    soon: "Coming soon",
    sample: "Sample price",
    footer: {
      tagline: "One command line for the security of what you build and run, for you and your AI agent.",
      family: "Also from Efolusi for security and servers:",
      and: "and",
      product: "Product",
      overview: "Overview",
      trust: "Trust",
      limits: "What cops will not do",
      report: "Report a flaw",
      docs: "Docs",
      start: "Get started",
      agents: "For programs and agents",
      roadmap: "Roadmap",
      project: "Project",
      releases: "Releases",
      licence: "Commercial licence",
      rights:
        "© 2026 PT Efolusi Dunia Teknologi. The cops command line © Sugeng Agung Suganda, free software under AGPL-3.0. Logos of other products belong to their owners.",
      star: "Star on GitHub",
    },
}

const ID: typeof EN = {
    skip: "Lewati ke konten",
    home: "Beranda cops",
    nav: { label: "Utama", index: "Produk", pricing: "Harga", compare: "Perbandingan", security: "Keamanan", docs: "Dokumentasi" },
    github: "GitHub",
    download: "Unduh",
    downloadCops: "Unduh cops",
    source: "Kode sumber di GitHub",
    menu: "Menu",
    toDark: "Tema gelap",
    toLight: "Tema terang",
    otherLang: { label: "English" },
    copy: "Salin perintah",
    copied: "Tersalin",
    copiedStatus: "Tersalin ke papan klip",
    copyFailed: "Tidak bisa menyalin. Pilih perintahnya, lalu salin sendiri.",
    notCopied: "Tidak tersalin",
    pause: "Jeda gerakan",
    soon: "Segera hadir",
    sample: "Harga contoh",
    footer: {
      tagline: "Satu baris perintah untuk keamanan apa yang Anda bangun dan jalankan, untuk Anda dan agen AI Anda.",
      family: "Juga dari Efolusi untuk keamanan dan server:",
      and: "dan",
      product: "Produk",
      overview: "Ikhtisar",
      trust: "Kepercayaan",
      limits: "Yang tidak akan dilakukan cops",
      report: "Laporkan celah",
      docs: "Dokumentasi",
      start: "Mulai",
      agents: "Untuk program dan agen",
      roadmap: "Peta jalan",
      project: "Proyek",
      releases: "Rilis",
      licence: "Lisensi komersial",
      rights:
        "© 2026 PT Efolusi Dunia Teknologi. Baris perintah cops © Sugeng Agung Suganda, perangkat lunak bebas di bawah AGPL-3.0. Logo produk lain milik pemiliknya.",
      star: "Beri bintang di GitHub",
    },
}

export type Common = typeof EN
export const COMMON: Record<Lang, Common> = { en: EN, id: ID }
