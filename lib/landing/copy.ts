/**
 * All text of the landing page, in English and Indonesian.
 *
 * COPY RULE: every claim here is backed by the Go source or the output of the
 * command line (the sgnd/cops repository, REPO_URL) at CHECKED_COMMIT. There is no
 * release and no tag, so the page names a commit, not a version. When the
 * commit moves, the page is read again against the new source, then
 * CHECKED_COMMIT and the `ref:` of .github/workflows/ci.yml move together
 * (test/ci.test.ts keeps the two in step). Nothing planned is advertised as
 * existing: what is not built yet is said on the page (the "limits" section).
 * test/cli-source.test.ts reads the source at that commit in CI; locally it
 * runs when COPS_CLI_DIR names a checkout. What the command line prints, shown on
 * the page, is in lib/landing/output.ts: it is the command line's own words, not copy.
 *
 * Both languages share one type, so a missing key fails the type check.
 * Backticks in a string render as inline code (see Inline in
 * components/features/landing/words.tsx). A sentence does not start with the
 * product name: it is written in lower case, as the command is.
 *
 * The sentences that say what the command line does (no network call, NEEDS_PERSON, the
 * lockfiles, the connections of a red check, the exit codes) are pinned word for word in
 * test/copy.test.ts, so that rewording one means reading the source again.
 */

import {
  CISA_KEV_URL,
  CONTACT_EMAIL,
  EFOLUSI_URL,
  EPSS_URL,
  ISSUES_URL,
  LICENSE_URL,
  OSV_URL,
  PLATFORM_PRIVACY_URL,
  PLATFORM_TERMS_URL,
  REPO_URL,
  SECURITY_URL,
} from "../addresses"

export type Lang = "en" | "id"

export const LANGS: readonly Lang[] = ["en", "id"]

export const PATHS: Record<Lang, string> = { en: "/", id: "/id" }

/** The commit of the command line whose source and output the page was checked against. */
export const CHECKED_COMMIT = "851c28f"

/**
 * Numbers the page states. test/cli-source.test.ts reads each from the Go source. The count of
 * secret rules is written as a word in the copy ("Seven", "Tujuh"); test/copy.test.ts ties the word to it.
 */
export const RED_PORT_COUNT = 18
export const SECRET_RULE_COUNT = 7
export const GO_VERSION = "1.27"
export const LOCKFILES = ["go.mod", "package-lock.json", "npm-shrinkwrap.json", "pnpm-lock.yaml", "yarn.lock"] as const

/** How a person gets cops today: release archives are coming soon, so it is built from source. */
export const BUILD_COMMANDS = ["git clone https://github.com/sgnd/cops.git", "cd cops && make build", "./bin/cops version"] as const

/** The blocks of output on the page (lib/landing/output.ts). Each has a label in `terminals`. */
export type TerminalId =
  | "sample"
  | "secret"
  | "dependency"
  | "config"
  | "red"
  | "prompt"
  | "agentBlue"
  | "agentRed"
  | "noData"
  | "withData"
  | "build"

type Item = { title: string; body: string }
type Team = Item & { who: string }
type Faq = { q: string; a: string }
type Link = { label: string; href: string }

export type Copy = {
  htmlLang: string
  ogLocale: string
  /** `card` is the tagline printed on the social card. */
  meta: { title: string; description: string; card: string }
  header: {
    homeLabel: string
    skipLabel: string
    navLabel: string
    nav: { checks: string; teams: string; limits: string; build: string }
    otherLanguage: { label: string; lang: Lang }
    themeToLight: string
    themeToDark: string
  }
  hero: {
    before: string
    accent: string
    after: string
    sub: string
    build: string
    github: string
    proof: string
    proofLink: string
  }
  checks: { title: string; lede: string; rows: readonly Item[]; sourcesLead: string }
  teams: { title: string; lede: string; blue: Team; red: Team; program: Item }
  limits: { title: string; lede: string; statement: Item; lockfiles: Item; items: readonly Item[] }
  build: { title: string; lede: string; note: string; answers: { title: string; items: readonly Faq[] } }
  /** The frame of every block of output. `{n}` in a cut marker is a number of the run. */
  terminal: { exit: string; copy: string; copyWhat: string; copied: string; copyFailed: string; cutFindings: string; cutLine: string; cutLines: string; cutRest: string }
  terminals: Record<TerminalId, string>
  errors: { title: string; body: string; retry: string; reload: string }
  notFound: { title: string; body: string; home: string }
  footer: {
    tag: string
    product: { title: string; links: readonly Link[] }
    project: { title: string; links: readonly Link[] }
    legal: { title: string; links: readonly Link[] }
    rights: string
    madeIn: string
  }
}

const lockfileList = LOCKFILES.map((name) => `\`${name}\``)

const en: Copy = {
  htmlLang: "en",
  ogLocale: "en_US",
  meta: {
    title: "cops · DevSecOps checks from one command line",
    description:
      "Open-source command line that finds leaked secrets, vulnerable packages and risky Dockerfile and CI settings in your project. Release archives: coming soon.",
    card: "Find leaked secrets, vulnerable packages and risky CI settings",
  },
  header: {
    homeLabel: "cops home",
    skipLabel: "Skip to content",
    navLabel: "Page sections",
    nav: { checks: "Checks", teams: "Teams", limits: "Limits", build: "Build" },
    otherLanguage: { label: "Bahasa Indonesia", lang: "id" },
    themeToLight: "Switch to light theme",
    themeToDark: "Switch to dark theme",
  },
  hero: {
    before: "Find ",
    accent: "leaked secrets",
    after: ", vulnerable packages and risky CI settings.",
    sub: "An open-source command line for people and AI agents. It reads your project on your own machine, with no account and no upload. Release archives and the installer are coming soon.",
    build: "Build it from source",
    github: "View source on GitHub",
    proof: `Checked against commit ${CHECKED_COMMIT} of the command line.`,
    proofLink: "What a clean result does not mean",
  },
  checks: {
    title: "What it checks today",
    lede: `Four kinds of check on your own files, one on a host. This is what the command line does at commit ${CHECKED_COMMIT}, and no more.`,
    rows: [
      {
        title: "Secrets in files and in git history",
        body: `Seven built-in rules look for AWS, Google Cloud, GitHub and Slack keys and tokens, private keys, and long random-looking values assigned to names such as \`password\` or \`token\`. With \`--history\` it also reads every version of every file that a branch, tag or stash still reaches, because a secret deleted from a file stays in the commits before. The value of a found secret is never printed.`,
      },
      {
        title: "Packages with known vulnerabilities",
        body: `Reads ${lockfileList.slice(0, -1).join(", ")} and ${lockfileList.at(-1)}. Each package is looked up in public advisory data stored on your machine. The answer says whether a flaw is known to be exploited (CISA) and how likely that is (EPSS), and puts reported malware at the top. \`cops update --data\` fetches the data, and only when you run it.`,
      },
      {
        title: "Dockerfiles, GitHub Actions and GitLab CI",
        body: "A Dockerfile is flagged when it runs as root, builds from an untagged or `latest` image, or pipes a download into a shell. A GitHub Actions workflow is flagged when it checks out a pull request under `pull_request_target`, puts text that an outsider controls inside a script, or runs with default token permissions. `.gitlab-ci.yml` is read together with the files of the repository that it includes.",
      },
      {
        title: "A host, from the outside",
        body: `\`cops red check HOST\` opens one connection to each of ${RED_PORT_COUNT} ports and asks one harmless question. It may open a second one, over TLS, to a port that gives no clear answer. It sends no login, reads no stored data and changes nothing. A service that answers without a login, such as Redis, Docker or Elasticsearch, is reported. Others are reported only as reachable.`,
      },
    ],
    sourcesLead: "Public data it reads:",
  },
  teams: {
    title: "Two teams, and who may start each",
    lede: "Every check belongs to one team, and the team is the first word of the command.",
    blue: {
      title: "Blue team: from the inside",
      body: "`cops blue check` reads the files and settings of a folder, by default the current one. It makes no network call.",
      who: "You or your AI agent can start it",
    },
    red: {
      title: "Red team: from the outside",
      body: "`cops red check HOST` sends requests to a running host. Use it only on hosts you own or may test in writing. Your own machine needs no permission. Before it sends anything to another host, it asks a person at a terminal to type the host name. An AI agent gets `NEEDS_PERSON`, and nothing is sent.",
      who: "Only a person at a terminal can start it",
    },
    program: {
      title: "When a program runs it",
      body: "At a terminal cops prints text. Run by a program, or with `COPS_AGENT=1`, it answers in JSON. Exit code 0 means the gate passed and 9 that it failed. The gate fails on any secret, on a finding of high or critical severity, on a vulnerability known to be exploited, on a check that failed, and on a check that had to leave something out. `cops schema` lists every command with its safety tier.",
    },
  },
  limits: {
    title: "Coming soon, and the limits of today",
    lede: `These are the limits at commit ${CHECKED_COMMIT}.`,
    statement: {
      title: "A clean result is not proof that a project is safe.",
      body: "It means the checks found nothing in the files they read, using the advisory data you last fetched. Advisories published since then, and malware nobody has reported, are not seen. Every answer ends with what was not checked.",
    },
    lockfiles: {
      title: "Other lockfiles",
      body: "Only the five files above are read. A project whose lockfiles are all of another kind, such as Poetry, Cargo or Bun, is not checked. With no advisory data on the machine, the dependency check is skipped and the gate can still pass, as the first run shows. Once the data is fetched, the same project fails the gate with `kind-failed`, as the second run shows. Naming the kind with `--only dependency` fails it in both cases.",
    },
    items: [
      {
        title: "Coming soon: more checks",
        body: "Source code analysis for insecure patterns, checks for malicious or typosquatted packages, license checks, and the web and TLS checks of the red team are coming soon. Name one of them with `--only` and the run fails.",
      },
      {
        title: "Other tools' rule formats",
        body: "Today it reads OSV advisory files, a format security teams already use. Coming soon: Gitleaks, Semgrep, Nuclei and Rego rules.",
      },
      {
        title: "The red team today",
        body: "It looks at the usual port of each service, so a console behind a web server on port 443 is not looked for today; the web checks are coming soon. The permission check stops an agent that runs cops as a program. It does not stop one that opens a terminal of its own and types the host name.",
      },
      {
        title: "Release: coming soon",
        body: "Release archives and the installer are coming soon. Until then you build cops from source. A command that is coming soon answers `NOT_BUILT`.",
      },
    ],
  },
  build: {
    title: "Build it from source",
    lede: `Release archives and the installer are coming soon. To build it today you need git and Go ${GO_VERSION}.`,
    note: "Then check a folder you own with `./bin/cops blue check`. The key for found secrets and the advisory data are kept in `~/.cops`, or in the folder that `COPS_HOME` names.",
    answers: {
      title: "Two short answers",
      items: [
        {
          q: "Does it run Gitleaks, Semgrep or Trivy?",
          a: "No. It is one scanner written from scratch. It never runs or wraps another scanner.",
        },
        {
          q: "Is it free?",
          a: "The command line is free and open source under AGPL-3.0. A commercial license is available on request if AGPL-3.0 does not fit.",
        },
      ],
    },
  },
  terminal: {
    exit: "exit code",
    copy: "Copy",
    copyWhat: "the command",
    copied: "Copied",
    copyFailed: "Could not copy. Select the text and copy it.",
    cutFindings: "... {n} more findings",
    cutLine: "... one more line",
    cutLines: "... {n} more lines",
    cutRest: "... the rest of the answer",
  },
  terminals: {
    sample: "A real run on a made-up folder",
    secret: "A real run: the key is gone from the file, not from the history",
    dependency: "A real run with a made-up advisory file",
    config: "A real run on the same made-up folder",
    red: "From the source, not run: a Redis store with no login",
    prompt: "From the source, not run: what a person is asked",
    agentBlue: "A real run as a program: the answer is JSON",
    agentRed: "A real run as a program: nothing is sent",
    noData: "A real run: a Poetry project, no advisory data",
    withData: "A real run: the same project, advisory files given",
    build: "Commands: clone, build, print the version",
  },
  errors: {
    title: "Something went wrong",
    body: "An unexpected error occurred. Try again, or reload the page.",
    retry: "Try again",
    reload: "Reload the page",
  },
  notFound: {
    title: "This page is not here",
    body: "The link may be old, or the page may have moved.",
    home: "Go to cops",
  },
  footer: {
    tag: "An open-source DevSecOps command line, made by Efolusi.",
    product: {
      title: "cops",
      links: [
        { label: "Checks", href: "#checks" },
        { label: "Teams", href: "#teams" },
        { label: "Limits", href: "#limits" },
        { label: "Build from source", href: "#build" },
      ],
    },
    project: {
      title: "Project",
      links: [
        { label: "Source on GitHub", href: REPO_URL },
        { label: "Open issues", href: ISSUES_URL },
        { label: "License (AGPL-3.0)", href: LICENSE_URL },
        { label: "Security policy", href: SECURITY_URL },
        { label: "More Efolusi products", href: EFOLUSI_URL },
        { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
      ],
    },
    legal: {
      title: "Legal",
      links: [
        { label: "Terms of service (Efolusi)", href: PLATFORM_TERMS_URL.en },
        { label: "Privacy policy (Efolusi)", href: PLATFORM_PRIVACY_URL.en },
      ],
    },
    rights: "All rights reserved.",
    madeIn: "Made in Indonesia",
  },
}

const id: Copy = {
  htmlLang: "id",
  ogLocale: "id_ID",
  meta: {
    title: "cops · Pemeriksaan DevSecOps dari satu baris perintah",
    description:
      "Baris perintah sumber terbuka yang menemukan rahasia bocor, paket rentan, dan pengaturan Dockerfile dan CI yang berisiko. Arsip rilis: segera hadir.",
    card: "Temukan rahasia bocor, paket rentan, dan pengaturan CI berisiko",
  },
  header: {
    homeLabel: "Beranda cops",
    skipLabel: "Lewati ke konten",
    navLabel: "Bagian halaman",
    nav: { checks: "Pemeriksaan", teams: "Tim", limits: "Batasan", build: "Bangun" },
    otherLanguage: { label: "English", lang: "en" },
    themeToLight: "Ganti ke tema terang",
    themeToDark: "Ganti ke tema gelap",
  },
  hero: {
    before: "Temukan ",
    accent: "rahasia yang bocor",
    after: ", paket rentan, dan pengaturan CI yang berisiko.",
    sub: "Baris perintah sumber terbuka untuk orang dan agen AI. Ia membaca proyek di komputer sendiri, tanpa akun dan tanpa unggahan. Arsip rilis dan pemasang segera hadir.",
    build: "Bangun dari kode sumber",
    github: "Lihat kode sumber di GitHub",
    proof: `Diperiksa terhadap commit ${CHECKED_COMMIT} dari baris perintahnya.`,
    proofLink: "Yang tidak dibuktikan oleh hasil bersih",
  },
  checks: {
    title: "Yang diperiksa saat ini",
    lede: `Empat jenis pemeriksaan pada berkas sendiri, satu pada sebuah host. Ini yang dikerjakan baris perintahnya pada commit ${CHECKED_COMMIT}, tidak lebih.`,
    rows: [
      {
        title: "Rahasia di berkas dan di riwayat git",
        body: `Tujuh aturan bawaan mencari kunci dan token AWS, Google Cloud, GitHub, dan Slack, kunci privat, serta nilai acak yang panjang pada nama seperti \`password\` atau \`token\`. Dengan \`--history\`, setiap versi dari setiap berkas yang masih dijangkau cabang, tag, atau stash ikut dibaca, karena rahasia yang sudah dihapus dari berkas tetap ada di commit sebelumnya. Nilai rahasia yang ditemukan tidak pernah dicetak.`,
      },
      {
        title: "Paket dengan kerentanan yang diketahui",
        body: `Membaca ${lockfileList.slice(0, -1).join(", ")}, dan ${lockfileList.at(-1)}. Setiap paket dicari di data peringatan publik yang tersimpan di komputer sendiri. Hasilnya menyebut apakah kerentanan diketahui sedang dieksploitasi (CISA) dan seberapa mungkin itu terjadi (EPSS), serta menaruh malware yang sudah dilaporkan di urutan teratas. \`cops update --data\` mengunduh datanya, dan hanya saat perintah itu dijalankan.`,
      },
      {
        title: "Dockerfile, GitHub Actions, dan GitLab CI",
        body: "Dockerfile ditandai jika berjalan sebagai root, memakai image tanpa tag atau bertag `latest`, atau menyalurkan hasil unduhan langsung ke shell. Workflow GitHub Actions ditandai jika mengambil pull request di bawah `pull_request_target`, menaruh teks yang dikendalikan orang luar di dalam skrip, atau berjalan dengan izin token bawaan. `.gitlab-ci.yml` dibaca bersama berkas-berkas repositori yang disertakannya.",
      },
      {
        title: "Sebuah host, dari luar",
        body: `\`cops red check HOST\` membuka satu sambungan ke masing-masing dari ${RED_PORT_COUNT} port dan mengajukan satu pertanyaan yang tidak berbahaya. Ia dapat membuka sambungan kedua, lewat TLS, ke port yang tidak memberi jawaban jelas. Ia tidak mencoba masuk ke layanan, tidak membaca data tersimpan, dan tidak mengubah apa pun. Layanan yang menjawab tanpa autentikasi, seperti Redis, Docker, atau Elasticsearch, dilaporkan. Yang lain dilaporkan hanya sebagai dapat dijangkau.`,
      },
    ],
    sourcesLead: "Data publik yang dibacanya:",
  },
  teams: {
    title: "Dua tim, dan siapa yang boleh memulainya",
    lede: "Setiap pemeriksaan milik satu tim, dan tim itu adalah kata pertama perintahnya.",
    blue: {
      title: "Tim biru: dari dalam",
      body: "`cops blue check` membaca berkas dan pengaturan sebuah map, secara bawaan map saat ini. Tidak ada panggilan jaringan.",
      who: "Orang atau agen AI boleh menjalankannya",
    },
    red: {
      title: "Tim merah: dari luar",
      body: "`cops red check HOST` mengirim permintaan ke host yang sedang berjalan. Gunakan hanya pada host milik sendiri atau yang boleh diuji secara tertulis. Komputer sendiri tidak memerlukan izin. Sebelum mengirim apa pun ke host lain, ia meminta seseorang di terminal mengetik nama host. Agen AI mendapat `NEEDS_PERSON`, dan tidak ada yang dikirim.",
      who: "Hanya orang di terminal yang boleh memulainya",
    },
    program: {
      title: "Saat sebuah program menjalankannya",
      body: "Di terminal, cops mencetak teks. Jika dijalankan program, atau dengan `COPS_AGENT=1`, jawabannya berupa JSON. Kode keluar 0 berarti gerbang lolos dan 9 berarti gagal. Gerbang gagal pada setiap rahasia, pada temuan dengan tingkat keparahan tinggi atau kritis, pada kerentanan yang diketahui sedang dieksploitasi, pada pemeriksaan yang gagal, dan pada pemeriksaan yang harus melewatkan sesuatu. `cops schema` mendaftar setiap perintah beserta tingkat keamanannya.",
    },
  },
  limits: {
    title: "Segera hadir, dan batas hari ini",
    lede: `Berikut batasannya pada commit ${CHECKED_COMMIT}.`,
    statement: {
      title: "Hasil bersih bukan bukti bahwa sebuah proyek aman.",
      body: "Artinya pemeriksaan tidak menemukan apa-apa di berkas yang dibacanya, dengan data peringatan yang terakhir diunduh. Peringatan yang terbit sesudahnya, dan malware yang belum dilaporkan siapa pun, tidak terlihat. Setiap jawaban ditutup dengan apa yang tidak diperiksa.",
    },
    lockfiles: {
      title: "Lockfile lain",
      body: "Hanya lima berkas di atas yang dibaca. Proyek yang semua lockfile-nya berjenis lain, seperti Poetry, Cargo, atau Bun, tidak diperiksa. Tanpa data peringatan di komputer, pemeriksaan dependensi dilewati dan gerbang masih bisa lolos, seperti pada proses pertama. Setelah datanya diunduh, proyek yang sama gagal di gerbang dengan `kind-failed`, seperti pada proses kedua. Menyebut jenisnya dengan `--only dependency` membuatnya gagal pada kedua keadaan.",
    },
    items: [
      {
        title: "Segera hadir: pemeriksaan lain",
        body: "Analisis kode sumber untuk pola yang tidak aman, pemeriksaan paket berbahaya atau paket peniru nama, pemeriksaan lisensi, serta pemeriksaan web dan TLS oleh tim merah segera hadir. Sebutkan salah satunya dengan `--only` dan prosesnya gagal.",
      },
      {
        title: "Format aturan alat lain",
        body: "Saat ini yang dibaca adalah berkas peringatan OSV, format yang sudah dipakai tim keamanan. Segera hadir: aturan Gitleaks, Semgrep, Nuclei, dan Rego.",
      },
      {
        title: "Tim merah hari ini",
        body: "Ia melihat port yang lazim untuk tiap layanan, sehingga konsol di balik peladen web pada port 443 tidak dicari hari ini; pemeriksaan web segera hadir. Pemeriksaan izin menghentikan agen yang menjalankan cops sebagai program. Pemeriksaan itu tidak menghentikan agen yang membuka terminalnya sendiri dan mengetik nama host.",
      },
      {
        title: "Rilis: segera hadir",
        body: "Arsip rilis dan pemasang segera hadir. Sampai saat itu, cops dibangun dari kode sumber. Perintah yang segera hadir menjawab `NOT_BUILT`.",
      },
    ],
  },
  build: {
    title: "Bangun dari kode sumber",
    lede: `Arsip rilis dan pemasang segera hadir. Untuk membangunnya hari ini diperlukan git dan Go ${GO_VERSION}.`,
    note: "Setelah itu periksa sebuah map milik sendiri dengan `./bin/cops blue check`. Kunci untuk rahasia yang ditemukan dan data peringatan disimpan di `~/.cops`, atau di map yang disebut `COPS_HOME`.",
    answers: {
      title: "Dua jawaban singkat",
      items: [
        {
          q: "Apakah cops menjalankan Gitleaks, Semgrep, atau Trivy?",
          a: "Tidak. Ia satu pemindai yang ditulis dari nol, dan tidak pernah menjalankan atau membungkus pemindai lain.",
        },
        {
          q: "Apakah gratis?",
          a: "Baris perintahnya gratis dan bersumber terbuka di bawah AGPL-3.0. Lisensi komersial tersedia atas permintaan jika AGPL-3.0 tidak cocok.",
        },
      ],
    },
  },
  terminal: {
    exit: "kode keluar",
    copy: "Salin",
    copyWhat: "perintahnya",
    copied: "Tersalin",
    copyFailed: "Gagal menyalin. Pilih teksnya lalu salin.",
    cutFindings: "... {n} temuan lainnya",
    cutLine: "... satu baris lainnya",
    cutLines: "... {n} baris lainnya",
    cutRest: "... sisa jawabannya",
  },
  terminals: {
    sample: "Hasil nyata pada map rekaan",
    secret: "Hasil nyata: kuncinya sudah hilang dari berkas, belum dari riwayat",
    dependency: "Hasil nyata dengan berkas peringatan rekaan",
    config: "Hasil nyata pada map rekaan yang sama",
    red: "Dari kode sumber, tidak dijalankan: Redis tanpa login",
    prompt: "Dari kode sumber, tidak dijalankan: yang ditanyakan kepada orang",
    agentBlue: "Hasil nyata sebagai program: jawabannya JSON",
    agentRed: "Hasil nyata sebagai program: tidak ada yang dikirim",
    noData: "Hasil nyata: proyek Poetry, tanpa data peringatan",
    withData: "Hasil nyata: proyek yang sama, dengan berkas peringatan",
    build: "Perintah: kloning, bangun, cetak versi",
  },
  errors: {
    title: "Terjadi kesalahan",
    body: "Terjadi kesalahan yang tidak terduga. Coba lagi, atau muat ulang halaman.",
    retry: "Coba lagi",
    reload: "Muat ulang halaman",
  },
  notFound: {
    title: "Halaman ini tidak ada",
    body: "Tautannya mungkin sudah lama, atau halamannya sudah dipindahkan.",
    home: "Ke beranda cops",
  },
  footer: {
    tag: "Baris perintah DevSecOps sumber terbuka, dibuat oleh Efolusi.",
    product: {
      title: "cops",
      links: [
        { label: "Pemeriksaan", href: "#checks" },
        { label: "Tim", href: "#teams" },
        { label: "Batasan", href: "#limits" },
        { label: "Bangun dari kode sumber", href: "#build" },
      ],
    },
    project: {
      title: "Proyek",
      links: [
        { label: "Kode sumber di GitHub", href: REPO_URL },
        { label: "Isu terbuka", href: ISSUES_URL },
        { label: "Lisensi (AGPL-3.0)", href: LICENSE_URL },
        { label: "Kebijakan keamanan", href: SECURITY_URL },
        { label: "Produk Efolusi lainnya", href: EFOLUSI_URL },
        { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
      ],
    },
    legal: {
      title: "Legal",
      links: [
        { label: "Ketentuan layanan (Efolusi)", href: PLATFORM_TERMS_URL.id },
        { label: "Kebijakan privasi (Efolusi)", href: PLATFORM_PRIVACY_URL.id },
      ],
    },
    rights: "Seluruh hak dilindungi.",
    madeIn: "Dibuat di Indonesia",
  },
}

export const COPY: Record<Lang, Copy> = { en, id }

/** Public sources of the advisory data, linked under the list of checks. */
export const DATA_SOURCES = [
  { name: "OSV", url: OSV_URL },
  { name: "CISA", url: CISA_KEV_URL },
  { name: "EPSS", url: EPSS_URL },
] as const
