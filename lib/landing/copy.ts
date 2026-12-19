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
 * runs when COPS_CLI_DIR names a checkout.
 *
 * Both languages share one type, so a missing key fails the type check.
 * Backticks in a string render as inline code (see Inline in
 * components/features/landing/words.tsx). A sentence does not start with the
 * product name: it is written in lower case, as the command is.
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

/** How a person gets cops today: there is no release, so it is built from source. */
export const BUILD_COMMANDS = ["git clone https://github.com/sgnd/cops.git", "cd cops && make build", "./bin/cops version"] as const

/**
 * A real run of `cops blue check` on a made-up folder (a fake key in settings.ini, a Dockerfile, a
 * workflow), shortened at the "..." lines. The words are the command line's own, so they are the
 * same in both languages; test/cli-source.test.ts finds each message in its source.
 */
export const SAMPLE_COMMAND = "cops blue check"
export const SAMPLE_OUTPUT = [
  "blue team: FAILED (secret-found, severity-high)",
  "",
  "high     secret  secret found by rule aws-access-key-id",
  "         at settings.ini:1",
  "         fix: remove the secret from the file and from git history, then revoke it and issue a new one",
  "",
  "high     iac  a RUN instruction pipes a download straight into a shell",
  "         at Dockerfile:2",
  "         fix: download the script to a file, check its hash, then run it",
  "",
  "...",
  "",
  "dependency skipped: the engine needs the network and the run is offline",
  "note: dependency: no package was checked; run cops update --data once to fetch the public advisory data, or give a folder of OSV files with --advisories",
  "not checked, not built yet: code, package, license",
] as const

type Row = { title: string; body: string; commands: readonly string[]; label: string }
type Item = { title: string; body: string }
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
    nav: { checks: string; teams: string; limits: string; build: string; faq: string }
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
    sampleLabel: string
    sampleNote: string
  }
  checks: { title: string; lede: string; rows: readonly Row[]; sourcesLead: string }
  teams: {
    title: string
    lede: string
    blue: Item
    red: Item
    program: Item
    programLabel: string
    programCommands: readonly string[]
  }
  limits: { title: string; lede: string; items: readonly Item[] }
  build: { title: string; lede: string; label: string; note: string }
  faq: { title: string; items: readonly Faq[] }
  errors: { title: string; body: string; retry: string; reload: string }
  notFound: { title: string; body: string; home: string }
  band: { before: string; accent: string; after: string; body: string; build: string }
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
      "Open-source command line that finds leaked secrets, vulnerable packages and risky Dockerfile and CI settings in your project. Early: no release yet.",
    card: "Find leaked secrets, vulnerable packages and risky CI settings",
  },
  header: {
    homeLabel: "cops home",
    skipLabel: "Skip to content",
    navLabel: "Page sections",
    nav: { checks: "Checks", teams: "Teams", limits: "Limits", build: "Build", faq: "FAQ" },
    otherLanguage: { label: "Bahasa Indonesia", lang: "id" },
    themeToLight: "Switch to light theme",
    themeToDark: "Switch to dark theme",
  },
  hero: {
    before: "Find ",
    accent: "leaked secrets",
    after: ", vulnerable packages and risky CI settings.",
    sub: "An open-source command line for people and AI agents. It reads your project on your own machine, with no account and no upload. It is early: there is no release yet.",
    build: "Build it from source",
    github: "View source on GitHub",
    proof: `Checked against commit ${CHECKED_COMMIT} of the command line. A clean result is not proof that a project is safe.`,
    sampleLabel: "A real run on a made-up folder",
    sampleNote:
      "The folder holds a fake key, a Dockerfile and a workflow. Shortened at the dots. The value of the key is never printed. Exit code 9 means the gate failed.",
  },
  checks: {
    title: "What it checks today",
    lede: `Four kinds of check on your own files, one on a host. This is what the command line does at commit ${CHECKED_COMMIT}, and no more.`,
    rows: [
      {
        title: "Secrets in files and in git history",
        body: `Seven built-in rules look for AWS, Google Cloud, GitHub and Slack keys and tokens, private keys, and long random-looking values assigned to names such as \`password\` or \`token\`. With \`--history\` it also reads every version of every file that a branch, tag or stash still reaches, because a secret deleted from a file stays in the commits before. The value of a found secret is never printed.`,
        label: "Command: check for secrets, git history included",
        commands: ["cops blue check --only secret --history"],
      },
      {
        title: "Packages with known vulnerabilities",
        body: `Reads ${lockfileList.slice(0, -1).join(", ")} and ${lockfileList.at(-1)}. Each package is looked up in public advisory data stored on your machine. The answer says whether a flaw is known to be exploited (CISA) and how likely that is (EPSS), and puts reported malware at the top. \`cops update --data\` fetches the data, and only when you run it.`,
        label: "Commands: fetch the advisory data, then check packages",
        commands: ["cops update --data", "cops blue check --only dependency"],
      },
      {
        title: "Dockerfiles, GitHub Actions and GitLab CI",
        body: "A Dockerfile is flagged when it runs as root, builds from an untagged or `latest` image, or pipes a download into a shell. A GitHub Actions workflow is flagged when it checks out a pull request under `pull_request_target`, puts text that an outsider controls inside a script, or runs with default token permissions. `.gitlab-ci.yml` is read together with the files of the repository that it includes.",
        label: "Command: check Dockerfiles and CI files",
        commands: ["cops blue check --only iac,workflow"],
      },
      {
        title: "A host, from the outside",
        body: `\`cops red check HOST\` opens one connection to each of ${RED_PORT_COUNT} ports and asks one harmless question. It tries no login, reads no stored data and changes nothing. A service that answers without a login, such as Redis, Docker or Elasticsearch, is reported. Others are reported only as reachable.`,
        label: "Command: look at a host you may test",
        commands: ["cops red check staging.example.com"],
      },
    ],
    sourcesLead: "Public data it reads:",
  },
  teams: {
    title: "Two teams, and who may start each",
    lede: "Every check belongs to one team, and the team is the first word of the command.",
    blue: {
      title: "Blue team: from the inside",
      body: "`cops blue check` reads the files and settings of a folder, by default the current one. It makes no network call. You or your AI agent can start it.",
    },
    red: {
      title: "Red team: from the outside",
      body: "`cops red check HOST` sends requests to a running host, so it needs permission for that host. Your own machine needs none. For any other host, a person at a terminal types its name to say the test is allowed. An AI agent gets `NEEDS_PERSON`, and nothing is sent.",
    },
    program: {
      title: "When a program runs it",
      body: "At a terminal cops prints text. Run by a program, or with `COPS_AGENT=1`, it answers in JSON. Exit code 0 means the gate passed and 9 that it failed. The gate fails on any secret, on a finding of high or critical severity, on a vulnerability known to be exploited, on a check that failed, and on a check that had to leave something out. `cops schema` lists every command with its safety tier.",
    },
    programLabel: "Commands: list the commands, check as an agent",
    programCommands: ["cops schema", "COPS_AGENT=1 cops blue check"],
  },
  limits: {
    title: "What it does not do yet",
    lede: `A clean result means that these checks found nothing, and nothing more. These are the limits at commit ${CHECKED_COMMIT}.`,
    items: [
      {
        title: "A clean result is not proof",
        body: "It means the checks found nothing in the files they read, using the advisory data you last fetched. Advisories published since then, and malware nobody has reported, are not seen. Every answer ends with what was not checked.",
      },
      {
        title: "Not built yet",
        body: "Source code analysis for insecure patterns, checks for malicious or typosquatted packages, license checks, and the web and TLS checks of the red team. Name one of them with `--only` and the run fails.",
      },
      {
        title: "Other lockfiles",
        body: "Only the five files above are read. A project whose lockfiles are all of another kind, such as Poetry, Cargo or Bun, fails the gate instead of passing as clean.",
      },
      {
        title: "Other tools' rule formats",
        body: "The aim is to read the rule formats that security teams already use. Today only OSV advisory files are read. Gitleaks, Semgrep, Nuclei and Rego rules are planned and not read yet.",
      },
      {
        title: "The red team is shallow",
        body: "It looks only at the usual port of each service, so a console behind a web server on port 443 is not found. The permission check stops an agent that runs cops as a program. It does not stop one that opens a terminal of its own and types the host name.",
      },
      {
        title: "No release yet",
        body: "There is no release, no installer and no fixed set of commands. A command that is not built answers `NOT_BUILT`.",
      },
    ],
  },
  build: {
    title: "Build it from source",
    lede: `There is no release and no installer yet. You need git and Go ${GO_VERSION}.`,
    label: "Commands: clone, build, print the version",
    note: "Then check a folder you own with `./bin/cops blue check`. The key for found secrets and the advisory data are kept in `~/.cops`, or in the folder that `COPS_HOME` names.",
  },
  faq: {
    title: "Short answers",
    items: [
      {
        q: "Does my code leave my machine?",
        a: "No. A blue check reads files and makes no network call. `cops update --data` downloads public advisory files, whole files at fixed addresses, so nobody learns which packages you have. A red check sends requests, only to the host you name.",
      },
      {
        q: "Does cops run Gitleaks, Semgrep or Trivy?",
        a: "No. It is one scanner written from scratch. It never runs or wraps another scanner.",
      },
      {
        q: "Can I check a server that is not mine?",
        a: "Only if its owner allowed it in writing. The tool tests only what you own or may test in writing, and it asks a person at a terminal to confirm before it sends anything to another host.",
      },
      {
        q: "How does an AI agent use it?",
        a: "As a program: it reads the JSON answer and the exit code. An agent can run blue checks. A red check of another host answers `NEEDS_PERSON` until a person confirms. `cops schema` lists each command with its safety tier.",
      },
      {
        q: "Is it free?",
        a: "The command line is free and open source under AGPL-3.0. A commercial licence is available on request if AGPL-3.0 does not fit.",
      },
    ],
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
  band: {
    before: "Read the ",
    accent: "source",
    after: ", or build it now.",
    body: "The source is AGPL-3.0 and on GitHub. The open issues are the plan.",
    build: "Build from source",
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
        { label: "Licence (AGPL-3.0)", href: LICENSE_URL },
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
      "Baris perintah sumber terbuka yang menemukan rahasia bocor, paket rentan, dan pengaturan Dockerfile dan CI yang berisiko. Masih awal: belum ada rilis.",
    card: "Temukan rahasia bocor, paket rentan, dan pengaturan CI berisiko",
  },
  header: {
    homeLabel: "Beranda cops",
    skipLabel: "Lewati ke konten",
    navLabel: "Bagian halaman",
    nav: { checks: "Pemeriksaan", teams: "Tim", limits: "Batasan", build: "Bangun", faq: "Tanya jawab" },
    otherLanguage: { label: "English", lang: "en" },
    themeToLight: "Ganti ke tema terang",
    themeToDark: "Ganti ke tema gelap",
  },
  hero: {
    before: "Temukan ",
    accent: "rahasia yang bocor",
    after: ", paket rentan, dan pengaturan CI yang berisiko.",
    sub: "Baris perintah sumber terbuka untuk orang dan agen AI. Ia membaca proyek di komputer sendiri, tanpa akun dan tanpa unggahan. Masih tahap awal: belum ada rilis.",
    build: "Bangun dari kode sumber",
    github: "Lihat kode sumber di GitHub",
    proof: `Diperiksa terhadap commit ${CHECKED_COMMIT} dari baris perintahnya. Hasil bersih bukan bukti bahwa sebuah proyek aman.`,
    sampleLabel: "Hasil nyata pada map rekaan",
    sampleNote:
      "Map itu berisi kunci palsu, sebuah Dockerfile, dan sebuah workflow. Dipersingkat pada titik-titik. Nilai kunci tidak pernah dicetak. Kode keluar 9 berarti gerbang gagal.",
  },
  checks: {
    title: "Yang diperiksa saat ini",
    lede: `Empat jenis pemeriksaan pada berkas sendiri, satu pada sebuah host. Ini yang dikerjakan baris perintahnya pada commit ${CHECKED_COMMIT}, tidak lebih.`,
    rows: [
      {
        title: "Rahasia di berkas dan di riwayat git",
        body: `Tujuh aturan bawaan mencari kunci dan token AWS, Google Cloud, GitHub, dan Slack, kunci privat, serta nilai acak yang panjang pada nama seperti \`password\` atau \`token\`. Dengan \`--history\`, setiap versi dari setiap berkas yang masih dijangkau cabang, tag, atau stash ikut dibaca, karena rahasia yang sudah dihapus dari berkas tetap ada di commit sebelumnya. Nilai rahasia yang ditemukan tidak pernah dicetak.`,
        label: "Perintah: periksa rahasia, termasuk riwayat git",
        commands: ["cops blue check --only secret --history"],
      },
      {
        title: "Paket dengan kerentanan yang diketahui",
        body: `Membaca ${lockfileList.slice(0, -1).join(", ")}, dan ${lockfileList.at(-1)}. Setiap paket dicari di data peringatan publik yang tersimpan di komputer sendiri. Hasilnya menyebut apakah kerentanan diketahui sedang dieksploitasi (CISA) dan seberapa mungkin itu terjadi (EPSS), serta menaruh malware yang sudah dilaporkan di urutan teratas. \`cops update --data\` mengunduh datanya, dan hanya saat perintah itu dijalankan.`,
        label: "Perintah: unduh data peringatan, lalu periksa paket",
        commands: ["cops update --data", "cops blue check --only dependency"],
      },
      {
        title: "Dockerfile, GitHub Actions, dan GitLab CI",
        body: "Dockerfile ditandai jika berjalan sebagai root, memakai image tanpa tag atau bertag `latest`, atau menyalurkan hasil unduhan langsung ke shell. Workflow GitHub Actions ditandai jika mengambil pull request di bawah `pull_request_target`, menaruh teks yang dikendalikan orang luar di dalam skrip, atau berjalan dengan izin token bawaan. `.gitlab-ci.yml` dibaca bersama berkas-berkas repositori yang disertakannya.",
        label: "Perintah: periksa Dockerfile dan berkas CI",
        commands: ["cops blue check --only iac,workflow"],
      },
      {
        title: "Sebuah host, dari luar",
        body: `\`cops red check HOST\` membuka satu sambungan ke tiap dari ${RED_PORT_COUNT} port dan mengajukan satu pertanyaan yang tidak berbahaya. Ia tidak mencoba masuk ke layanan, tidak membaca data tersimpan, dan tidak mengubah apa pun. Layanan yang menjawab tanpa autentikasi, seperti Redis, Docker, atau Elasticsearch, dilaporkan. Yang lain dilaporkan hanya sebagai dapat dijangkau.`,
        label: "Perintah: periksa host yang boleh diuji",
        commands: ["cops red check staging.example.com"],
      },
    ],
    sourcesLead: "Data publik yang dibacanya:",
  },
  teams: {
    title: "Dua tim, dan siapa yang boleh memulainya",
    lede: "Setiap pemeriksaan milik satu tim, dan tim itu adalah kata pertama perintahnya.",
    blue: {
      title: "Tim biru: dari dalam",
      body: "`cops blue check` membaca berkas dan pengaturan sebuah map, secara bawaan map saat ini. Tidak ada panggilan jaringan. Orang atau agen AI boleh menjalankannya.",
    },
    red: {
      title: "Tim merah: dari luar",
      body: "`cops red check HOST` mengirim permintaan ke host yang sedang berjalan, jadi perlu izin untuk host itu. Komputer sendiri tidak memerlukannya. Untuk host lain, seseorang di terminal mengetik namanya untuk menyatakan bahwa pengujian diizinkan. Agen AI mendapat `NEEDS_PERSON`, dan tidak ada yang dikirim.",
    },
    program: {
      title: "Saat sebuah program menjalankannya",
      body: "Di terminal, cops mencetak teks. Jika dijalankan program, atau dengan `COPS_AGENT=1`, jawabannya berupa JSON. Kode keluar 0 berarti gerbang lolos dan 9 berarti gagal. Gerbang gagal pada setiap rahasia, pada temuan dengan tingkat keparahan tinggi atau kritis, pada kerentanan yang diketahui sedang dieksploitasi, pada pemeriksaan yang gagal, dan pada pemeriksaan yang harus melewatkan sesuatu. `cops schema` mendaftar setiap perintah beserta tingkat keamanannya.",
    },
    programLabel: "Perintah: daftar perintah, periksa sebagai agen",
    programCommands: ["cops schema", "COPS_AGENT=1 cops blue check"],
  },
  limits: {
    title: "Yang belum bisa dilakukan",
    lede: `Hasil bersih hanya berarti pemeriksaan ini tidak menemukan apa-apa, tidak lebih. Berikut batasannya pada commit ${CHECKED_COMMIT}.`,
    items: [
      {
        title: "Hasil bersih bukan bukti",
        body: "Artinya pemeriksaan tidak menemukan apa-apa di berkas yang dibacanya, dengan data peringatan yang terakhir diunduh. Peringatan yang terbit sesudahnya, dan malware yang belum dilaporkan siapa pun, tidak terlihat. Setiap jawaban ditutup dengan apa yang tidak diperiksa.",
      },
      {
        title: "Belum dibangun",
        body: "Analisis kode sumber untuk pola yang tidak aman, pemeriksaan paket berbahaya atau paket peniru nama, pemeriksaan lisensi, serta pemeriksaan web dan TLS oleh tim merah. Sebutkan salah satunya dengan `--only` dan prosesnya gagal.",
      },
      {
        title: "Lockfile lain",
        body: "Hanya lima berkas di atas yang dibaca. Proyek yang semua lockfile-nya berjenis lain, seperti Poetry, Cargo, atau Bun, gagal di gerbang, bukan lolos sebagai bersih.",
      },
      {
        title: "Format aturan alat lain",
        body: "Tujuannya membaca format aturan yang sudah dipakai tim keamanan. Saat ini yang dibaca baru berkas peringatan OSV. Aturan Gitleaks, Semgrep, Nuclei, dan Rego direncanakan dan belum dibaca.",
      },
      {
        title: "Tim merah masih dangkal",
        body: "Ia hanya melihat port yang lazim untuk tiap layanan, sehingga konsol di balik peladen web pada port 443 tidak ditemukan. Pemeriksaan izin menghentikan agen yang menjalankan cops sebagai program. Pemeriksaan itu tidak menghentikan agen yang membuka terminalnya sendiri dan mengetik nama host.",
      },
      {
        title: "Belum ada rilis",
        body: "Belum ada rilis, belum ada pemasang, dan kumpulan perintahnya belum tetap. Perintah yang belum dibangun menjawab `NOT_BUILT`.",
      },
    ],
  },
  build: {
    title: "Bangun dari kode sumber",
    lede: `Belum ada rilis dan belum ada pemasang. Yang diperlukan: git dan Go ${GO_VERSION}.`,
    label: "Perintah: kloning, bangun, cetak versi",
    note: "Setelah itu periksa sebuah map milik sendiri dengan `./bin/cops blue check`. Kunci untuk rahasia yang ditemukan dan data peringatan disimpan di `~/.cops`, atau di map yang disebut `COPS_HOME`.",
  },
  faq: {
    title: "Jawaban singkat",
    items: [
      {
        q: "Apakah kode saya keluar dari komputer?",
        a: "Tidak. Pemeriksaan tim biru membaca berkas dan tidak melakukan panggilan jaringan. `cops update --data` mengunduh berkas peringatan publik secara utuh dari alamat tetap, sehingga tidak ada yang tahu paket apa yang dipakai. Pemeriksaan tim merah mengirim permintaan, hanya ke host yang disebut.",
      },
      {
        q: "Apakah cops menjalankan Gitleaks, Semgrep, atau Trivy?",
        a: "Tidak. Ia satu pemindai yang ditulis dari nol, dan tidak pernah menjalankan atau membungkus pemindai lain.",
      },
      {
        q: "Bolehkah saya memeriksa peladen yang bukan milik saya?",
        a: "Hanya jika pemiliknya mengizinkan secara tertulis. Yang diuji hanya apa yang dimiliki atau boleh diuji secara tertulis, dan orang di terminal diminta mengonfirmasi sebelum ada yang dikirim ke host lain.",
      },
      {
        q: "Bagaimana agen AI memakainya?",
        a: "Sebagai program: ia membaca jawaban JSON dan kode keluarnya. Agen boleh menjalankan pemeriksaan tim biru. Pemeriksaan tim merah pada host lain menjawab `NEEDS_PERSON` sampai seseorang mengonfirmasi. `cops schema` mendaftar setiap perintah beserta tingkat keamanannya.",
      },
      {
        q: "Apakah gratis?",
        a: "Baris perintahnya gratis dan bersumber terbuka di bawah AGPL-3.0. Lisensi komersial tersedia atas permintaan jika AGPL-3.0 tidak cocok.",
      },
    ],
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
  band: {
    before: "Baca ",
    accent: "kode sumbernya",
    after: ", atau bangun sekarang.",
    body: "Kode sumbernya berlisensi AGPL-3.0 dan ada di GitHub. Isu yang terbuka adalah rencananya.",
    build: "Bangun dari kode sumber",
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
