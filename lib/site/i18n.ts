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

import { HELP_MAIL } from "../addresses"
import { LEGAL_ENTITY, MAKER } from "../legal"

export type Lang = "en" | "id"
export const LANGS: readonly Lang[] = ["en", "id"]

export { COPS_VERSION } from "./version"

export type Page = "index" | "security" | "compare" | "pricing" | "docs" | "download" | "logo" | "states"
/** The pages a visitor reads, in the sitemap. The board of states (/en/states, /id/states) is for the people who build the site. */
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

/** The address of a page in a language: "/en" and "/id" for the home page, "/en/security" and "/id/security" for the others. */
export function pathOf(lang: Lang, page: Page, hash = ""): string {
  const slug = SLUG[page]
  const path = slug ? `/${lang}/${slug}` : `/${lang}`
  return hash ? `${path}#${hash}` : path
}

/** The addresses the English pages had before they moved under /en; each answers a 308 (lib/language-redirect.ts). */
export const OLD_ENGLISH_PATHS: readonly string[] = Object.values(SLUG)
  .filter((slug) => slug !== "")
  .map((slug) => `/${slug}`)

/** The language a social card or a share uses. */
export const OG_LOCALE: Record<Lang, string> = { en: "en_US", id: "id_ID" }

const EN = {
    skip: "Skip to content",
    home: "Cops home",
    nav: { label: "Main", index: "Product", pricing: "Pricing", compare: "Compare", security: "Security", docs: "Docs" },
    github: "GitHub",
    download: "Download",
    downloadCops: "Download Cops",
    source: "Source on GitHub",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    toDark: "Switch to dark theme",
    toLight: "Switch to light theme",
    // The name starts with the code the button shows, so a person who says what they see reaches it (WCAG 2.5.3).
    otherLang: { name: "ID, Bahasa Indonesia", tip: "Bahasa Indonesia", code: "ID" },
    copy: "Copy the command",
    copied: "Copied",
    copiedStatus: "Copied to the clipboard",
    copyFailed: "Could not copy. Select the command and copy it by hand.",
    notCopied: "Not copied",
    soon: "Coming soon",
    footer: {
      tagline: "One command line for the security of what you build and run, for you and your AI agent.",
      family: "Also from Efolusi for security and servers:",
      and: "and",
      product: "Product",
      overview: "Overview",
      trust: "Trust",
      limits: "What Cops will not do",
      report: "Report a flaw",
      docs: "Docs",
      start: "Get started",
      agents: "For programs and agents",
      roadmap: "Coming soon",
      issue: "Open an issue on GitHub",
      mail: `Email ${HELP_MAIL}`,
      project: "Project",
      releases: "Releases",
      licence: "Commercial licence",
      rights:
        `© 2026 ${LEGAL_ENTITY} (Efolusi), the company that runs this site and will offer the paid parts of Cops, coming soon. The Cops command line © ${MAKER}, who makes it, free software under AGPL-3.0. Logos of other products belong to their owners.`,
      star: "Star on GitHub",
    },
}

const ID: typeof EN = {
    skip: "Lewati ke konten",
    home: "Beranda Cops",
    nav: { label: "Utama", index: "Produk", pricing: "Harga", compare: "Perbandingan", security: "Keamanan", docs: "Dokumentasi" },
    github: "GitHub",
    download: "Unduh",
    downloadCops: "Unduh Cops",
    source: "Kode sumber di GitHub (bahasa Inggris)",
    menuOpen: "Buka menu",
    menuClose: "Tutup menu",
    toDark: "Ganti ke tema gelap",
    toLight: "Ganti ke tema terang",
    otherLang: { name: "EN, English", tip: "English", code: "EN" },
    copy: "Salin perintah",
    copied: "Tersalin",
    copiedStatus: "Tersalin ke papan klip",
    copyFailed: "Tidak bisa menyalin. Pilih perintahnya, lalu salin sendiri.",
    notCopied: "Tidak tersalin",
    soon: "Segera hadir",
    footer: {
      tagline: "Satu command line untuk keamanan apa yang Anda bangun dan jalankan, untuk Anda dan agen AI Anda.",
      family: "Juga dari Efolusi untuk keamanan dan server:",
      and: "dan",
      product: "Produk",
      overview: "Ikhtisar",
      trust: "Kepercayaan",
      limits: "Yang tidak akan dilakukan Cops",
      report: "Laporkan celah (bahasa Inggris)",
      docs: "Dokumentasi",
      start: "Mulai",
      agents: "Untuk program dan agen",
      roadmap: "Segera hadir (bahasa Inggris)",
      issue: "Buka isu di GitHub (bahasa Inggris)",
      mail: `Kirim email ke ${HELP_MAIL}`,
      project: "Proyek",
      releases: "Rilis (bahasa Inggris)",
      licence: "Lisensi komersial (bahasa Inggris)",
      rights:
        `© 2026 ${LEGAL_ENTITY} (Efolusi), perusahaan yang menjalankan situs ini dan akan menyediakan bagian berbayar Cops, segera hadir. Command line Cops © ${MAKER}, pembuatnya, perangkat lunak bebas di bawah AGPL-3.0. Logo produk lain milik pemiliknya.`,
      star: "Beri bintang di GitHub (bahasa Inggris)",
    },
}

export type Common = typeof EN
export const COMMON: Record<Lang, Common> = { en: EN, id: ID }
