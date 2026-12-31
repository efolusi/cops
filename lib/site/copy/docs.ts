/** The docs page, in English and Indonesian. The guides are parts of the README of sgnd/cops, by their anchors. */
import { START } from "../start"

const en = {
  meta: {
    title: "Cops docs: get started and the command reference",
    description: "Install Cops and start with three commands, then the commands, their flags, the JSON answer for programs and agents, and the exit codes.",
  },
  hero: {
    title: "Cops docs",
    lead: "Install Cops and start with three commands, then find each command, its flags, the JSON answer for programs and agents, and what every exit code means.",
    readme: "Read the README",
    words: ["README", "cops update --data", "cops blue check", "cops --help"],
  },
  start: {
    title: "Install Cops and run your first check",
    lead: "The first line installs Cops on macOS and Linux; the download page has the file for Windows. Then see the version, fetch the advisory data and check a folder.",
    notes: [START.en.path, START.en.data, START.en.rc],
  },
  guides: {
    title: "Guides in the Cops repository",
    open: "Open the guide",
    openRoadmap: "Open what's coming soon",
    items: [
      ["first-steps", "First steps", "Why the first check fails the gate, and the one command that fixes it."],
      ["what-works-today", "What each check reads", "Secrets, the git history, the package files of eight package managers, Dockerfiles and CI files."],
      ["advisory-data", "Advisory data", "The eight public files `cops update --data` fetches, and how to work offline."],
      ["what-cops-reads-beside-the-manifest-and-when-it-says-unresolved", "When a package is unresolved", "The settings files Cops reads beside a lockfile, and when it refuses to guess."],
      ["what-v100-keeps-stable", "What stays the same from v1.0.0 on", "The commands, fields, names and exit codes that, from the final v1.0.0 until 2.0.0, change only by adding."],
    ],
    roadmap: ["Coming soon", "The checks that come next, in the order they come, and what Cops will not do."],
  },
  ref: {
    title: "The commands and their tiers",
    lead: "The tier says what a command may do. These are the commands to start with; `cops schema` prints every command that works, with its tier, and `--help` after a command names its flags.",
    head: ["Command", "Tier", "Does"],
    rows: [
      ["cops blue check [FOLDER]", "change", "Checks a folder from the inside"],
      ["cops red check HOST", "person", "Asks the services of a host"],
      ["cops update --data", "safety", "Fetches the advisory data"],
      ["cops version", "read", "The version and its commit"],
      ["cops schema", "read", "The commands that work"],
    ],
    tiersTitle: "What each tier means",
    tiers: [
      ["read", "Only looks."],
      ["change", "Writes only what can be undone, or Cops's own files. A blue check makes no network call and leaves your folder as it is; it keeps a key of its own in `~/.cops`."],
      ["safety", "Can weaken Cops's own checks. `cops update` has this tier as a whole; with `--data` it only fetches the advisory data."],
      ["dangerous", "Cannot be undone, or removes what others use. `cops red grant remove HOST`, which deletes a saved permission, has this tier."],
      ["person", "Needs a person. A red check of another host runs only with a person's permission, saved or given at the terminal; your own machine needs none, except for an active check, which always needs a saved permission marked active."],
    ],
    terminal: "Terminal: cops blue check --help",
  },
  contract: {
    title: "For programs and AI agents",
    lead: "When stdout is not a terminal, or with `COPS_AGENT=1`, Cops answers with one JSON object: `ok`, `command`, `data` or `error`, and `meta`.",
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
    title: "Dokumentasi Cops: mulai dan referensi perintah",
    description: "Pasang Cops dan mulai dengan tiga perintah, lalu perintahnya, flag-nya, jawaban JSON untuk program dan agen, dan kode keluarnya.",
  },
  hero: {
    title: "Dokumentasi Cops",
    lead: "Pasang Cops dan mulai dengan tiga perintah, lalu temukan setiap perintah, flag-nya, jawaban JSON untuk program dan agen, dan arti setiap kode keluar. README dan panduannya berbahasa Inggris.",
    readme: "Baca README",
    words: ["README", "cops update --data", "cops blue check", "cops --help"],
  },
  start: {
    title: "Pasang Cops dan jalankan pemeriksaan pertama",
    lead: "Baris pertama memasang Cops di macOS dan Linux; halaman unduhan punya file untuk Windows. Lalu lihat versinya, unduh data peringatan, dan periksa sebuah folder.",
    notes: [START.id.path, START.id.data, START.id.rc],
  },
  guides: {
    title: "Panduan di repositori Cops",
    open: "Buka panduan (bahasa Inggris)",
    openRoadmap: "Buka daftarnya (bahasa Inggris)",
    items: [
      ["first-steps", "Langkah pertama", "Mengapa pemeriksaan pertama membuat gerbang gagal, dan satu perintah yang memperbaikinya."],
      ["what-works-today", "Yang dibaca setiap pemeriksaan", "Rahasia, riwayat git, file paket delapan pengelola paket, Dockerfile, dan file CI."],
      ["advisory-data", "Data peringatan", "Delapan file publik yang diunduh `cops update --data`, dan cara bekerja tanpa jaringan."],
      ["what-cops-reads-beside-the-manifest-and-when-it-says-unresolved", "Saat paket tidak bisa dipastikan", "File pengaturan yang dibaca Cops di samping lockfile, dan kapan Cops menolak menebak."],
      ["what-v100-keeps-stable", "Yang tetap sama sejak v1.0.0", "Perintah, field, nama, dan kode keluar yang, sejak v1.0.0 final sampai 2.0.0, hanya bertambah."],
    ],
    roadmap: ["Segera hadir", "Pemeriksaan yang datang berikutnya, sesuai urutannya, dan yang tidak akan dilakukan Cops."],
  },
  ref: {
    title: "Perintah dan tingkatnya",
    lead: "Tingkat menyebut apa yang boleh dilakukan sebuah perintah. Ini perintah untuk memulai; `cops schema` mencetak setiap perintah yang berfungsi beserta tingkatnya, dan `--help` setelah perintah menyebut flag-nya.",
    head: ["Perintah", "Tingkat", "Fungsinya"],
    rows: [
      ["cops blue check [FOLDER]", "change", "Memeriksa folder dari dalam"],
      ["cops red check HOST", "person", "Bertanya ke layanan sebuah host"],
      ["cops update --data", "safety", "Mengunduh data peringatan"],
      ["cops version", "read", "Versi dan commit-nya"],
      ["cops schema", "read", "Perintah yang berfungsi"],
    ],
    tiersTitle: "Arti setiap tingkat",
    tiers: [
      ["read", "Hanya melihat."],
      ["change", "Hanya menulis yang bisa dibatalkan, atau file milik Cops sendiri. Pemeriksaan biru tidak melakukan panggilan jaringan dan tidak mengubah folder Anda; Cops menyimpan kuncinya sendiri di `~/.cops`."],
      ["safety", "Bisa melemahkan pemeriksaan Cops sendiri. `cops update` secara keseluruhan bertingkat ini; dengan `--data` perintah itu hanya mengunduh data peringatan."],
      ["dangerous", "Tidak bisa dibatalkan, atau menghapus yang dipakai orang lain. `cops red grant remove HOST`, yang menghapus izin tersimpan, bertingkat ini."],
      ["person", "Perlu manusia. Pemeriksaan merah ke host lain hanya berjalan dengan izin dari manusia, yang disimpan atau diberikan di terminal; komputer Anda sendiri tidak perlu izin, kecuali untuk pemeriksaan aktif, yang selalu perlu izin tersimpan bertanda aktif."],
    ],
    terminal: "Terminal: cops blue check --help",
  },
  contract: {
    title: "Untuk program dan agen AI",
    lead: "Bila stdout bukan terminal, atau dengan `COPS_AGENT=1`, Cops menjawab dengan satu objek JSON: `ok`, `command`, `data` atau `error`, dan `meta`.",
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
