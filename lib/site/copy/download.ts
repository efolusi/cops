/** The download page, in English and Indonesian. Every fact is README "Install" and install.sh of sgnd/cops. */
import { COPS_VERSION } from "../version"
const en = {
  meta: {
    title: "Download cops for macOS, Linux and Windows",
    description: `Download cops ${COPS_VERSION}: one file for macOS, Linux or Windows, checked against its SHA-256.`,
  },
  hero: {
    title: "Download cops",
    lead: "One file for your system, with no Go and no build. The install script checks its SHA-256 against the release before it puts `cops` in `~/.local/bin`.",
    words: ["cops_linux_amd64", "SHA-256 ok", "macOS", "Linux", "Windows"],
  },
  ways: {
    title: "Three ways to install cops",
    unix: { title: "macOS and Linux", body: `The line above installs ${COPS_VERSION}, the archive for your system, arm64 or amd64. \`COPS_VERSION\` names the release, \`COPS_INSTALL_DIR\` another folder. To read the script first, download it, read it, then run it:` },
    windows: { title: "Windows", body: "Download `cops_windows_amd64.zip` from the release and put `cops.exe` in a folder on your `PATH`.", open: "Open the release" },
    source: { title: "From source", body: "With the Go version that `go.mod` names. The program is `bin/cops`; `cops version` says it is a development build." },
    packages: "Packages",
    managers: ["Homebrew", "apt and rpm", "winget"],
  },
  files: {
    title: "The files of a release",
    lead: "Every release has these five archives and `checksums.txt` with the SHA-256 of each.",
    head: ["System", "Processor", "Archive"],
    rows: [
      ["macOS", "Apple silicon (arm64)", "cops_darwin_arm64.tar.gz"],
      ["macOS", "Intel (amd64)", "cops_darwin_amd64.tar.gz"],
      ["Linux", "arm64", "cops_linux_arm64.tar.gz"],
      ["Linux", "amd64", "cops_linux_amd64.tar.gz"],
      ["Windows", "amd64", "cops_windows_amd64.zip"],
    ],
  },
  first: {
    title: "After the install: three commands",
    lead: "The first check on a new machine has no advisory data yet, and the gate fails until you fetch it once (about 300 MB).",
    steps: ["See the version", "Fetch the advisory data", "Check a folder"],
  },
}

export type DownloadCopy = typeof en

const id: DownloadCopy = {
  meta: {
    title: "Unduh cops untuk macOS, Linux, dan Windows",
    description: `Unduh cops ${COPS_VERSION}: satu file untuk macOS, Linux, atau Windows, dicek dengan SHA-256-nya.`,
  },
  hero: {
    title: "Unduh cops",
    lead: "Satu file untuk sistem Anda, tanpa Go dan tanpa build. Skrip pemasang mengecek SHA-256-nya dengan rilis sebelum menaruh `cops` di `~/.local/bin`.",
    words: ["cops_linux_amd64", "SHA-256 ok", "macOS", "Linux", "Windows"],
  },
  ways: {
    title: "Tiga cara memasang cops",
    unix: { title: "macOS dan Linux", body: `Baris di atas memasang ${COPS_VERSION}, arsip untuk sistem Anda, arm64 atau amd64. \`COPS_VERSION\` menyebut rilisnya, \`COPS_INSTALL_DIR\` folder lain. Untuk membaca skripnya dulu, unduh, baca, lalu jalankan:` },
    windows: { title: "Windows", body: "Unduh `cops_windows_amd64.zip` dari rilisnya dan taruh `cops.exe` di folder yang ada di `PATH` Anda.", open: "Buka halaman rilis" },
    source: { title: "Dari kode sumber", body: "Dengan versi Go yang disebut `go.mod`. Programnya `bin/cops`; `cops version` menyebut bahwa itu build pengembangan." },
    packages: "Paket",
    managers: ["Homebrew", "apt dan rpm", "winget"],
  },
  files: {
    title: "File sebuah rilis",
    lead: "Setiap rilis punya lima arsip ini dan `checksums.txt` berisi SHA-256 masing-masing.",
    head: ["Sistem", "Prosesor", "Arsip"],
    rows: [
      ["macOS", "Apple silicon (arm64)", "cops_darwin_arm64.tar.gz"],
      ["macOS", "Intel (amd64)", "cops_darwin_amd64.tar.gz"],
      ["Linux", "arm64", "cops_linux_arm64.tar.gz"],
      ["Linux", "amd64", "cops_linux_amd64.tar.gz"],
      ["Windows", "amd64", "cops_windows_amd64.zip"],
    ],
  },
  first: {
    title: "Setelah terpasang: tiga perintah",
    lead: "Pemeriksaan pertama di komputer baru belum punya data peringatan, dan gerbang gagal sampai Anda mengunduhnya sekali (sekitar 300 MB).",
    steps: ["Lihat versinya", "Unduh data peringatan", "Periksa sebuah folder"],
  },
}

export const DOWNLOAD: Record<"en" | "id", DownloadCopy> = { en, id }
