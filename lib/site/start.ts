import { COPS_VERSION } from "./version"

/**
 * The one getting-started sequence: the install line (lib/addresses.ts, INSTALL_LINE), then these three commands.
 * The home, docs and download pages all show it from here.
 */
export const AFTER_INSTALL = ["cops version", "cops update --data", "cops blue check"] as const

/** The final release a candidate leads to: v1.0.0 for v1.0.0-rc.8. */
const FINAL = COPS_VERSION.split("-rc.")[0]

/**
 * The sentences those pages share, so each question has one answer. From sgnd/cops at COPS_VERSION: `rc` README
 * "Install", `path` install.sh (the line it prints when the folder is not on PATH), `data` README "First steps" and
 * "Advisory data". When COPS_VERSION is no longer a release candidate, `rc` goes (test/start.test.ts says so).
 */
export const START = {
  en: {
    rc: `The \`rc\` in \`${COPS_VERSION}\` means release candidate: a release made ahead of the final ${FINAL}, so people can use it and report problems before that one is out.`,
    path: "The commands work when the install folder, `~/.local/bin`, is on your `PATH`. If it is not, the install script prints a line to run now and to add to your shell's startup file.",
    data: "The first check fails the gate until `cops update --data` has fetched the advisory data (about 300 MB). Run it again when you want newer data.",
  },
  id: {
    rc: `\`rc\` pada \`${COPS_VERSION}\` berarti release candidate (kandidat rilis): rilis yang dibuat sebelum ${FINAL} final, supaya orang bisa memakainya dan melaporkan masalah sebelum ${FINAL} terbit.`,
    path: "Perintahnya berfungsi bila folder pemasangan, `~/.local/bin`, ada di `PATH` Anda. Bila tidak ada, skrip pemasang mencetak satu baris untuk dijalankan sekarang dan ditambahkan ke file startup shell Anda.",
    data: "Pemeriksaan pertama membuat gerbang gagal sampai `cops update --data` mengunduh data peringatan (sekitar 300 MB). Jalankan lagi bila Anda ingin data yang lebih baru.",
  },
}
