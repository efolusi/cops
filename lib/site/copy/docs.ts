/** The docs page, in English and Indonesian. The guides are parts of the README of sgnd/cops, by their anchors. */
const en = {
  meta: {
    title: "cops docs: get started and the command reference",
    description: "Start with cops in three commands, then the commands, their flags, the JSON answer for programs and agents, and the exit codes.",
  },
  hero: {
    title: "cops docs",
    lead: "Start in three commands, then find each command, its flags, the JSON answer for programs and agents, and what every exit code means.",
    readme: "Read the README",
    words: ["README", "cops update --data", "cops blue check", "cops --help"],
  },
  guides: {
    title: "Guides in the cops repository",
    open: "Open the guide",
    openRoadmap: "Open what's coming soon",
    items: [
      ["first-steps", "First steps", "Why the first check fails the gate, and the one command that fixes it."],
      ["what-works-today", "What each check reads", "Secrets, the git history, the package files of eight package managers, Dockerfiles and CI files."],
      ["advisory-data", "Advisory data", "The eight public files `cops update --data` fetches, and how to work offline."],
      ["what-cops-reads-beside-the-manifest-and-when-it-says-unresolved", "When a package is unresolved", "The settings files cops reads beside a lockfile, and when it refuses to guess."],
      ["what-v100-keeps-stable", "What v1.0.0 keeps stable", "The commands, fields, names and exit codes that change only by adding until 2.0.0."],
    ],
    roadmap: ["Coming soon", "The checks that come next, in the order they come, and what cops will not do."],
  },
  ref: {
    title: "The commands and their tiers",
    lead: "The tier says what a command may do. `cops schema` prints this list; `--help` after a command names its flags.",
    head: ["Command", "Tier", "Does"],
    rows: [
      ["cops blue check [FOLDER]", "change", "Checks a folder from the inside"],
      ["cops red check HOST", "person", "Asks the services of a host"],
      ["cops update --data", "safety", "Fetches the advisory data"],
      ["cops version", "read", "The version and its commit"],
      ["cops schema", "read", "The commands that work"],
    ],
    terminal: "Terminal: cops blue check --help",
  },
  contract: {
    title: "For programs and AI agents",
    lead: "When stdout is not a terminal, or with `COPS_AGENT=1`, cops answers with one JSON object: `ok`, `command`, `data` or `error`, and `meta`.",
    points: ["A program reads the codes and names; the text for people may change", "The fields are pinned by a test against a fixed run of each team"],
    head: ["Exit code", "Means"],
    exits: [
      ["0", "The gate passed"],
      ["9", "The gate failed"],
      ["6", "A person has to decide (`NEEDS_PERSON`)"],
      ["1", "An error, `COMING_SOON` too"],
      ["2", "Usage"],
      ["3", "Not found"],
    ],
  },
}

export type DocsCopy = typeof en

const id: DocsCopy = {
  meta: {
    title: "Dokumentasi cops: mulai dan referensi perintah",
    description: "Mulai dengan cops dalam tiga perintah, lalu perintahnya, flag-nya, jawaban JSON untuk program dan agen, dan kode keluarnya.",
  },
  hero: {
    title: "Dokumentasi cops",
    lead: "Mulai dalam tiga perintah, lalu temukan setiap perintah, flag-nya, jawaban JSON untuk program dan agen, dan arti setiap kode keluar.",
    readme: "Baca README",
    words: ["README", "cops update --data", "cops blue check", "cops --help"],
  },
  guides: {
    title: "Panduan di repositori cops",
    open: "Buka panduan",
    openRoadmap: "Buka yang segera hadir",
    items: [
      ["first-steps", "Langkah pertama", "Mengapa pemeriksaan pertama membuat gerbang gagal, dan satu perintah yang memperbaikinya."],
      ["what-works-today", "Yang dibaca setiap pemeriksaan", "Rahasia, riwayat git, berkas paket delapan pengelola paket, Dockerfile, dan berkas CI."],
      ["advisory-data", "Data peringatan", "Delapan berkas publik yang diunduh `cops update --data`, dan cara bekerja tanpa jaringan."],
      ["what-cops-reads-beside-the-manifest-and-when-it-says-unresolved", "Saat paket tidak bisa dipastikan", "Berkas pengaturan yang dibaca cops di samping lockfile, dan kapan cops menolak menebak."],
      ["what-v100-keeps-stable", "Yang dijaga tetap oleh v1.0.0", "Perintah, field, nama, dan kode keluar yang hanya bertambah sampai 2.0.0."],
    ],
    roadmap: ["Segera hadir", "Pemeriksaan yang datang berikutnya, sesuai urutannya, dan yang tidak akan dilakukan cops."],
  },
  ref: {
    title: "Perintah dan tingkatnya",
    lead: "Tingkat menyebut apa yang boleh dilakukan sebuah perintah. `cops schema` mencetak daftar ini; `--help` setelah perintah menyebut flag-nya.",
    head: ["Perintah", "Tingkat", "Fungsinya"],
    rows: [
      ["cops blue check [FOLDER]", "change", "Memeriksa map dari dalam"],
      ["cops red check HOST", "person", "Bertanya ke layanan sebuah host"],
      ["cops update --data", "safety", "Mengunduh data peringatan"],
      ["cops version", "read", "Versi dan commit-nya"],
      ["cops schema", "read", "Perintah yang berfungsi"],
    ],
    terminal: "Terminal: cops blue check --help",
  },
  contract: {
    title: "Untuk program dan agen AI",
    lead: "Bila stdout bukan terminal, atau dengan `COPS_AGENT=1`, cops menjawab dengan satu objek JSON: `ok`, `command`, `data` atau `error`, dan `meta`.",
    points: ["Program membaca kode dan nama; teks untuk manusia bisa berubah", "Field-nya dikunci oleh pengujian terhadap satu proses tetap untuk tiap tim"],
    head: ["Kode keluar", "Artinya"],
    exits: [
      ["0", "Gerbang lolos"],
      ["9", "Gerbang gagal"],
      ["6", "Manusia harus memutuskan (`NEEDS_PERSON`)"],
      ["1", "Kesalahan, termasuk `COMING_SOON`"],
      ["2", "Cara pakai salah"],
      ["3", "Tidak ditemukan"],
    ],
  },
}

export const DOCS: Record<"en" | "id", DocsCopy> = { en, id }
